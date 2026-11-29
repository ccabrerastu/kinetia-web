import { db, withTransaction, type Db, type ResultadoEscritura } from '../config/db'
import {
  DIAS_VIGENCIA_SESION_GRATIS,
  HORAS_MIN_CANCELACION,
  MESES_VENTANA_SESION_GRATIS,
  SESIONES_PARA_SESION_GRATIS,
} from '../config/negocio'
import { AppError } from '../errors/AppError'
import type {
  AgendarCitaDto,
  AgendaDto,
  AsistenciaCitaDto,
  BuscarSesionesDto,
  CancelarCitaDto,
  HorarioCitaDto,
  ReprogramarCitaDto,
} from '../schemas/cita.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { formatearFecha, normalizarHora } from '../utils/fechas'

interface SesionesVenta {
  idVenta: number
  idPaciente: number
  sesionesTotal: number
  sesionesRestantes: number
  sesionesPermitidas: number
}

/** De dónde sale la sesión de una cita: de un paquete o de una sesión gratis. */
interface FuenteSesion {
  idPaciente: number
  idVenta: number | null
  idSesionGratis: number | null
  numeroSesion: number
}

interface CitaParaCambio {
  estado: string
  idPaciente: number
  idVenta: number | null
  idSesionGratis: number | null
  aTiempo: number
  yaEsHora: number
}

/** Lo que le falta pagar a un paquete (tbVenta con alias `v`, la venta que lo abre): suma la venta y sus abonos. */
export const SQL_SALDO_PAQUETE = `GREATEST(v.precio_aplicado - (SELECT COALESCE(SUM(x.monto_pagado), 0) FROM tbVenta x
                                                          WHERE x.idVenta = v.idVenta OR x.idVentaOrigen = v.idVenta), 0)`

// ---------------------------------------------------------------- agendar

/** Agenda una cita dentro de una transacción (la reutiliza el registro de ventas). Devuelve el idCita. */
export async function agendarEnTransaccion(tx: Db, datos: AgendarCitaDto, idUsuario: number): Promise<number> {
  const fuente = await resolverFuente(tx, datos)
  await validarHorarioDisponible(tx, fuente.idPaciente, datos)
  // Una reprogramación puede caer entre otras sesiones del paquete: no exige ir al final, se renumera por fecha.
  if (datos.idCitaOrigen) await exigirCitaReprogramable(tx, datos.idCitaOrigen, fuente)
  else await exigirDespuesDeLaUltimaSesion(tx, fuente, datos.fecha, normalizarHora(datos.hora))

  const { insertId } = await tx.query<ResultadoEscritura>('INSERT INTO tbCita SET ?', [
    {
      idPaciente: fuente.idPaciente,
      idVenta: fuente.idVenta,
      idSesionGratis: fuente.idSesionGratis,
      idFisioterapeuta: datos.idFisioterapeuta,
      numero_sesion: fuente.numeroSesion,
      fecha: datos.fecha,
      hora: normalizarHora(datos.hora),
      idCitaOrigen: datos.idCitaOrigen ?? null,
      idUsuarioRegistro: idUsuario,
    },
  ])
  if (datos.idCitaOrigen && fuente.idVenta !== null) await renumerarSesiones(tx, fuente.idVenta)
  return insertId
}

export async function agendar(datos: AgendarCitaDto, idUsuario: number) {
  const idCita = await withTransaction((tx) => agendarEnTransaccion(tx, datos, idUsuario))
  return db.exigir('SELECT * FROM vwCitaAgenda WHERE idCita = ?', [idCita], 'Cita no encontrada')
}

async function resolverFuente(tx: Db, { idVenta, idSesionGratis, fecha }: AgendarCitaDto): Promise<FuenteSesion> {
  if (idSesionGratis !== undefined) return resolverSesionGratis(tx, idSesionGratis, fecha)
  if (idVenta !== undefined) return resolverPaquete(tx, idVenta)
  throw AppError.badRequest('Indica el paquete o la sesión gratis')
}

async function resolverPaquete(tx: Db, idVenta: number): Promise<FuenteSesion> {
  const sesiones = await tx.exigir<SesionesVenta>(
    'SELECT * FROM vwSesionesVenta WHERE idVenta = ?',
    [idVenta],
    'No se encontró un paquete con sesiones para esa venta',
  )
  return {
    idPaciente: sesiones.idPaciente,
    idVenta,
    idSesionGratis: null,
    numeroSesion: calcularNumeroSesion(sesiones),
  }
}

/** La cita de canje debe ser de un premio sin canjear y caer a más tardar en su fecha de vencimiento. */
async function resolverSesionGratis(tx: Db, idSesionGratis: number, fechaCita: string): Promise<FuenteSesion> {
  // Se bloquea el premio para que no se canjee dos veces a la vez
  const premio = await tx.exigir<{ idPaciente: number; venceEn: string; canjeada: number }>(
    `SELECT idPaciente, vence_en,
            EXISTS (SELECT 1 FROM tbCita c WHERE c.idSesionGratis = tbSesionGratis.idSesionGratis
                    AND c.estado <> 'cancelada') AS canjeada
     FROM tbSesionGratis WHERE idSesionGratis = ? FOR UPDATE`,
    [idSesionGratis],
    'La sesión gratis no existe',
  )
  if (premio.canjeada) throw AppError.conflict('Esa sesión gratis ya fue canjeada')
  if (fechaCita > premio.venceEn) {
    throw AppError.conflict(`La sesión gratis vence el ${premio.venceEn}: agenda la cita a más tardar ese día`)
  }
  return { idPaciente: premio.idPaciente, idVenta: null, idSesionGratis, numeroSesion: 1 }
}

/**
 * Valida fisioterapeuta, fecha futura, horario de atención, cupo y que el paciente esté libre.
 * Se exporta para validar la primera cita ANTES de insertar la venta y así no quemar códigos.
 */
export async function validarHorarioDisponible(tx: Db, idPaciente: number, horario: HorarioCitaDto) {
  const hora = normalizarHora(horario.hora)
  await exigirFisioterapeutaActivo(tx, horario.idFisioterapeuta)
  await exigirFechaFutura(tx, horario.fecha, hora)
  const capacidad = await bloquearHorario(tx, horario.fecha, hora)
  await exigirCupo(tx, horario.fecha, hora, capacidad)
  await exigirPacienteLibre(tx, idPaciente, horario.fecha, hora)
}

async function exigirFisioterapeutaActivo(tx: Db, idFisioterapeuta: number) {
  await tx.exigir(
    'SELECT 1 FROM tbFisioterapeuta WHERE idFisioterapeuta = ? AND activo = 1',
    [idFisioterapeuta],
    'El fisioterapeuta no existe o está inactivo',
  )
}

async function exigirFechaFutura(tx: Db, fecha: string, hora: string) {
  const [{ futura }] = await tx.select<{ futura: number }>('SELECT TIMESTAMP(?, ?) > NOW() AS futura', [fecha, hora])
  if (!futura) throw AppError.badRequest('La cita debe ser en una fecha y hora futuras')
}

/** Bloquea el bloque horario para que dos citas simultáneas no superen el cupo. Devuelve su capacidad. */
async function bloquearHorario(tx: Db, fecha: string, hora: string): Promise<number> {
  const [horario] = await tx.select<{ capacidad: number }>(
    `SELECT capacidad FROM tbHorarioAtencion
     WHERE dia_semana = WEEKDAY(?) + 1 AND hora_inicio = ? AND activo = 1
     FOR UPDATE`,
    [fecha, hora],
  )
  if (!horario) throw AppError.badRequest('Esa fecha y hora está fuera del horario de atención')
  return horario.capacidad
}

async function exigirCupo(tx: Db, fecha: string, hora: string, capacidad: number) {
  const [{ ocupados }] = await tx.select<{ ocupados: number }>(
    `SELECT COUNT(*) AS ocupados FROM tbCita WHERE fecha = ? AND hora = ? AND estado <> 'cancelada'`,
    [fecha, hora],
  )
  if (ocupados >= capacidad) throw AppError.conflict(`Ese horario ya está lleno (máximo ${capacidad} pacientes)`)
}

async function exigirPacienteLibre(tx: Db, idPaciente: number, fecha: string, hora: string) {
  const citas = await tx.select(
    `SELECT 1 FROM tbCita WHERE idPaciente = ? AND fecha = ? AND hora = ? AND estado <> 'cancelada'`,
    [idPaciente, fecha, hora],
  )
  if (citas.length > 0) throw AppError.conflict('El paciente ya tiene una cita a esa hora')
}

/** Devuelve el número de la próxima sesión, o explica por qué no se puede agendar. */
function calcularNumeroSesion(sesiones: SesionesVenta): number {
  if (sesiones.sesionesRestantes <= 0) throw AppError.conflict('El paquete no tiene sesiones disponibles')

  const consumidas = sesiones.sesionesTotal - sesiones.sesionesRestantes
  if (consumidas >= sesiones.sesionesPermitidas) {
    throw AppError.conflict('Debe registrar el segundo abono para poder agendar más sesiones')
  }
  return consumidas + 1
}

/**
 * Las sesiones de un paquete van en orden: la nueva debe ser después de la última ya agendada
 * (se pueden agendar varias de una vez, pero la 3.ª no puede quedar antes que la 2.ª).
 */
async function exigirDespuesDeLaUltimaSesion(tx: Db, fuente: FuenteSesion, fecha: string, hora: string) {
  if (fuente.idVenta === null) return // la sesión gratis es una sola cita

  const [ultima] = await tx.select<{ numeroSesion: number; fecha: string; hora: string; posterior: number }>(
    `SELECT numero_sesion, fecha, hora, TIMESTAMP(?, ?) > TIMESTAMP(fecha, hora) AS posterior
     FROM tbCita WHERE idVenta = ? AND estado <> 'cancelada'
     ORDER BY fecha DESC, hora DESC LIMIT 1`,
    [fecha, hora, fuente.idVenta],
  )
  if (ultima && !ultima.posterior) {
    throw AppError.conflict(
      `La sesión ${fuente.numeroSesion} debe ser después de la sesión ${ultima.numeroSesion} (${formatearFecha(ultima.fecha)} a las ${ultima.hora.slice(0, 5)})`,
    )
  }
}

/** Numera las sesiones vigentes de un paquete en el orden en que ocurren (1, 2, 3...), sin huecos ni repetidos. */
async function renumerarSesiones(tx: Db, idVenta: number) {
  await tx.query(
    `UPDATE tbCita c
     JOIN (SELECT idCita, ROW_NUMBER() OVER (ORDER BY fecha, hora, idCita) AS n
           FROM tbCita WHERE idVenta = ? AND estado <> 'cancelada') orden ON orden.idCita = c.idCita
     SET c.numero_sesion = orden.n`,
    [idVenta],
  )
}

async function exigirCitaReprogramable(tx: Db, idCitaOrigen: number, fuente: FuenteSesion) {
  const origen = await tx.exigir<{ estado: string; idVenta: number | null; idSesionGratis: number | null }>(
    'SELECT estado, idVenta, idSesionGratis FROM tbCita WHERE idCita = ?',
    [idCitaOrigen],
    'La cita original no existe',
  )
  const mismaFuente = origen.idVenta === fuente.idVenta && origen.idSesionGratis === fuente.idSesionGratis
  if (!mismaFuente || origen.estado !== 'cancelada') {
    throw AppError.badRequest('Solo se puede reprogramar una cita cancelada del mismo paquete')
  }
}

// ---------------------------------------------------------------- cancelar y asistencia

async function bloquearCita(tx: Db, idCita: number): Promise<CitaParaCambio> {
  return tx.exigir<CitaParaCambio>(
    `SELECT estado, idPaciente, idVenta, idSesionGratis,
            TIMESTAMP(fecha, hora) - INTERVAL ? HOUR > NOW() AS a_tiempo,
            TIMESTAMP(fecha, hora) <= NOW() AS ya_es_hora
     FROM tbCita WHERE idCita = ? FOR UPDATE`,
    [HORAS_MIN_CANCELACION, idCita],
    'Cita no encontrada',
  )
}

function exigirProgramada(cita: CitaParaCambio) {
  if (cita.estado !== 'programada') throw AppError.conflict(`La cita ya está ${cita.estado.replace('_', ' ')}`)
}

/** El motivo debe estar en el catálogo que se ofrece al cancelar y al reprogramar. */
async function exigirMotivoDeCancelacion(idMotivoCancelacion: number) {
  await db.exigir(
    'SELECT 1 FROM tbMotivoCancelacion WHERE idMotivoCancelacion = ? AND activo = 1 AND es_reprogramacion = 0',
    [idMotivoCancelacion],
    'El motivo no existe',
  )
}

/** Cancela a tiempo (hasta 1 hora antes): no descuenta la sesión y se puede reprogramar. */
export async function cancelar(idCita: number, datos: CancelarCitaDto, idUsuario: number) {
  await exigirMotivoDeCancelacion(datos.idMotivoCancelacion)
  await withTransaction((tx) => cancelarEnTransaccion(tx, idCita, datos, idUsuario))
  return { idCita, estado: 'cancelada' }
}

/** Cancela una cita programada a tiempo y deja registrado quién, cuándo y por qué. */
async function cancelarEnTransaccion(tx: Db, idCita: number, datos: CancelarCitaDto, idUsuario: number) {
  const cita = await bloquearCita(tx, idCita)
  exigirProgramada(cita)
  if (!cita.aTiempo) {
    throw AppError.conflict(`Solo se puede cancelar hasta ${HORAS_MIN_CANCELACION} hora antes de la cita`)
  }
  await tx.query(
    `UPDATE tbCita
     SET estado = 'cancelada', idMotivoCancelacion = ?, cancelacion_obs = ?, cancelado_en = NOW(), idUsuarioCancelacion = ?
     WHERE idCita = ?`,
    [datos.idMotivoCancelacion, datos.observacion ?? null, idUsuario, idCita],
  )
  // Si se cancela una sesión del medio, las siguientes suben de número (la 3.ª pasa a ser la 2.ª)
  if (cita.idVenta !== null) await renumerarSesiones(tx, cita.idVenta)
  return cita
}

/**
 * Pasa una cita a otro día u hora: cancela la original con el motivo elegido (el mismo catálogo que al cancelar) y crea
 * la nueva apuntando a ella (idCitaOrigen). Todo en una transacción: si el nuevo horario no vale, la original queda como estaba.
 * Con las dos filas enlazadas, el historial del paciente muestra de qué día a qué día se movió, por qué y quién lo hizo.
 */
export async function reprogramar(idCita: number, { idMotivoCancelacion, ...horario }: ReprogramarCitaDto, idUsuario: number) {
  await exigirMotivoDeCancelacion(idMotivoCancelacion)
  const idNueva = await withTransaction(async (tx) => {
    const observacion = `Reprogramada para el ${formatearFecha(horario.fecha)} a las ${normalizarHora(horario.hora).slice(0, 5)}`
    const original = await cancelarEnTransaccion(
      tx,
      idCita,
      { idMotivoCancelacion, observacion },
      idUsuario,
    )
    const fuente = original.idVenta !== null ? { idVenta: original.idVenta } : { idSesionGratis: original.idSesionGratis ?? undefined }
    return agendarEnTransaccion(tx, { ...horario, ...fuente, idCitaOrigen: idCita }, idUsuario)
  })
  return db.exigir('SELECT * FROM vwCitaAgenda WHERE idCita = ?', [idNueva], 'Cita no encontrada')
}

/**
 * Marca a mano si el paciente vino o no. "no_asistio" sí descuenta la sesión.
 * Al marcar "asistio" se revisa si el paciente ganó una sesión gratis.
 */
export async function marcarAsistencia(idCita: number, { estado, observacion }: AsistenciaCitaDto, idUsuario: number) {
  const sesionGratisGanada = await withTransaction(async (tx) => {
    const cita = await bloquearCita(tx, idCita)
    exigirProgramada(cita)
    if (!cita.yaEsHora) throw AppError.conflict('Todavía no llega la hora de la cita')
    await tx.query(
      'UPDATE tbCita SET estado = ?, idUsuarioAsistencia = ?, asistencia_en = NOW(), observacion_sesion = ? WHERE idCita = ?',
      [estado, idUsuario, observacion ?? null, idCita],
    )
    return estado === 'asistio' && cita.idVenta !== null ? otorgarSesionGratisSiCorresponde(tx, cita.idPaciente) : false
  })
  return { idCita, estado, sesionGratisGanada }
}

/**
 * Premio único: el paciente gana 1 sesión gratis la primera vez que asiste a 10 sesiones (de
 * paquetes que acumulan) dentro de 6 meses. Si ya recibió su premio, no se le da otro.
 * Vence DIAS_VIGENCIA_SESION_GRATIS días después de la 10.ª sesión.
 */
async function otorgarSesionGratisSiCorresponde(tx: Db, idPaciente: number): Promise<boolean> {
  const premios = await tx.select('SELECT 1 FROM tbSesionGratis WHERE idPaciente = ?', [idPaciente])
  if (premios.length > 0) return false

  const recientes = await tx.select<{ idCita: number; fecha: string }>(
    `SELECT c.idCita, c.fecha
     FROM tbCita c
     JOIN tbVenta v ON v.idVenta = c.idVenta
     JOIN tbOrigenPrecio o ON o.idOrigenPrecio = v.idOrigenPrecio
     WHERE c.idPaciente = ? AND c.estado = 'asistio' AND o.acumula_sesion_gratis = 1
     ORDER BY c.fecha DESC, c.hora DESC
     LIMIT ?`,
    [idPaciente, SESIONES_PARA_SESION_GRATIS],
  )
  if (recientes.length < SESIONES_PARA_SESION_GRATIS) return false

  const ultima = recientes[0]
  const primera = recientes[recientes.length - 1]
  const [{ dentroDelPlazo }] = await tx.select<{ dentroDelPlazo: number }>(
    'SELECT ? <= DATE_ADD(?, INTERVAL ? MONTH) AS dentro_del_plazo',
    [ultima.fecha, primera.fecha, MESES_VENTANA_SESION_GRATIS],
  )
  if (!dentroDelPlazo) return false

  const resultado = await tx.query<ResultadoEscritura>(
    'INSERT IGNORE INTO tbSesionGratis (idPaciente, idCitaGanadora, vence_en) VALUES (?, ?, DATE_ADD(?, INTERVAL ? DAY))',
    [idPaciente, ultima.idCita, ultima.fecha, DIAS_VIGENCIA_SESION_GRATIS],
  )
  return resultado.affectedRows > 0
}

// ---------------------------------------------------------------- consultas

export const agendaDelDia = () => db.select('SELECT * FROM vwCitaDia ORDER BY hora, paciente')

export const agenda = ({ desde, hasta }: AgendaDto) =>
  db.select('SELECT * FROM vwCitaAgenda WHERE fecha BETWEEN ? AND ? ORDER BY fecha, hora, paciente', [desde, hasta])

/** Cupos libres de cada bloque horario de una fecha. */
export const cupos = (fecha: string) =>
  db.select(
    `SELECT h.hora_inicio AS hora, h.capacidad, COUNT(c.idCita) AS ocupados,
            h.capacidad - COUNT(c.idCita) AS libres
     FROM tbHorarioAtencion h
     LEFT JOIN tbCita c ON c.fecha = ? AND c.hora = h.hora_inicio AND c.estado <> 'cancelada'
     WHERE h.dia_semana = WEEKDAY(?) + 1 AND h.activo = 1
     GROUP BY h.idHorarioAtencion, h.hora_inicio, h.capacidad
     ORDER BY h.hora_inicio`,
    [fecha, fecha],
  )

/** Filtro SQL de las vistas de sesiones: un paciente por su id, o la búsqueda por nombre, apellido o DNI. */
function filtroPaciente({ idPaciente, buscar }: Pick<BuscarSesionesDto, 'idPaciente' | 'buscar'>, tabla = '') {
  return idPaciente !== undefined
    ? { sql: `${tabla}idPaciente = ?`, params: [idPaciente] }
    : filtroBusqueda(buscar ?? '', [`${tabla}paciente`, `${tabla}dni`])
}

/** Paquetes de un paciente con sus sesiones (para el formulario de citas). */
export function sesiones(consulta: BuscarSesionesDto) {
  const filtro = filtroPaciente(consulta, 's.')
  const disponibles = consulta.soloDisponibles ? 'AND s.sesiones_restantes > 0' : ''
  return db.select(
    `SELECT s.*,
            (SELECT MAX(TIMESTAMP(c.fecha, c.hora)) FROM tbCita c
             WHERE c.idVenta = s.idVenta AND c.estado <> 'cancelada') AS ultima_cita,
            ${SQL_SALDO_PAQUETE} AS saldo_pendiente,
            EXISTS (SELECT 1 FROM tbHorarioFijo h WHERE h.idVenta = s.idVenta) AS tiene_horario_fijo
     FROM vwSesionesVenta s JOIN tbVenta v ON v.idVenta = s.idVenta WHERE ${filtro.sql} ${disponibles} ORDER BY s.paciente, s.idVenta LIMIT 50`,
    filtro.params,
  )
}

/** Sesiones gratis ganadas y aún sin canjear (no vencidas) de un paciente o de los que coinciden con la búsqueda. */
export function sesionesGratis(consulta: BuscarSesionesDto) {
  const filtro = filtroPaciente(consulta)
  return db.select(`SELECT * FROM vwSesionGratisDisponible WHERE ${filtro.sql} ORDER BY paciente LIMIT 50`, filtro.params)
}
