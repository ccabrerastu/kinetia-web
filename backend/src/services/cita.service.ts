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
} from '../schemas/cita.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { normalizarHora } from '../utils/fechas'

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
  aTiempo: number
  yaEsHora: number
}

// ---------------------------------------------------------------- agendar

/** Agenda una cita dentro de una transacción (la reutiliza el registro de ventas). Devuelve el idCita. */
export async function agendarEnTransaccion(tx: Db, datos: AgendarCitaDto, idUsuario: number): Promise<number> {
  const fuente = await resolverFuente(tx, datos)
  await validarHorarioDisponible(tx, fuente.idPaciente, datos)
  if (datos.idCitaOrigen) await exigirCitaReprogramable(tx, datos.idCitaOrigen, fuente)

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
    `SELECT estado, idPaciente, idVenta,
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

/** Cancela a tiempo (hasta 1 hora antes): no descuenta la sesión y se puede reprogramar. */
export async function cancelar(idCita: number, datos: CancelarCitaDto) {
  await db.exigir(
    'SELECT 1 FROM tbMotivoCancelacion WHERE idMotivoCancelacion = ? AND activo = 1',
    [datos.idMotivoCancelacion],
    'El motivo de cancelación no existe',
  )

  await withTransaction(async (tx) => {
    const cita = await bloquearCita(tx, idCita)
    exigirProgramada(cita)
    if (!cita.aTiempo) {
      throw AppError.conflict(`Solo se puede cancelar hasta ${HORAS_MIN_CANCELACION} hora antes de la cita`)
    }
    await tx.query(
      `UPDATE tbCita
       SET estado = 'cancelada', idMotivoCancelacion = ?, cancelacion_obs = ?, cancelado_en = NOW()
       WHERE idCita = ?`,
      [datos.idMotivoCancelacion, datos.observacion ?? null, idCita],
    )
  })
  return { idCita, estado: 'cancelada' }
}

/**
 * Marca a mano si el paciente vino o no. "no_asistio" sí descuenta la sesión.
 * Al marcar "asistio" se revisa si el paciente ganó una sesión gratis.
 */
export async function marcarAsistencia(idCita: number, { estado }: AsistenciaCitaDto) {
  const sesionGratisGanada = await withTransaction(async (tx) => {
    const cita = await bloquearCita(tx, idCita)
    exigirProgramada(cita)
    if (!cita.yaEsHora) throw AppError.conflict('Todavía no llega la hora de la cita')
    await tx.query('UPDATE tbCita SET estado = ? WHERE idCita = ?', [estado, idCita])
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

/** Paquetes de un paciente con sus sesiones (buscador del formulario de citas). */
export function sesiones({ buscar, soloDisponibles }: BuscarSesionesDto) {
  const filtro = filtroBusqueda(buscar, ['paciente', 'dni'])
  const disponibles = soloDisponibles ? 'AND sesiones_restantes > 0' : ''
  return db.select(`SELECT * FROM vwSesionesVenta WHERE ${filtro.sql} ${disponibles} ORDER BY paciente LIMIT 50`, filtro.params)
}

/** Sesiones gratis ganadas y aún sin canjear de los pacientes que coinciden con la búsqueda. */
export function sesionesGratis({ buscar }: Pick<BuscarSesionesDto, 'buscar'>) {
  const filtro = filtroBusqueda(buscar, ['paciente', 'dni'])
  return db.select(`SELECT * FROM vwSesionGratisDisponible WHERE ${filtro.sql} ORDER BY paciente LIMIT 50`, filtro.params)
}
