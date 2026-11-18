import { withTransaction, type Db, type ResultadoEscritura } from '../config/db'
import { AppError } from '../errors/AppError'
import type { HorarioFijoDto } from '../schemas/cita.schema'
import { diaDeSemana, formatearFecha, normalizarHora, sumarDias } from '../utils/fechas'
import { agendarEnTransaccion, SQL_SALDO_PAQUETE } from './cita.service'

interface PaqueteParaHorarioFijo {
  idPaciente: number
  sesionesRestantes: number
  saldo: number
  tieneHorarioFijo: number
}

/** Lo que quedó agendado con un horario fijo. */
interface Resultado {
  idHorarioFijo: number
  creadas: { idCita: number; fecha: string; numeroSesion: number }[]
}

/** Solo un paquete pagado por completo (o por canje, que cuesta S/ 0) puede tener horario fijo. */
async function exigirPaqueteListo(tx: Db, idVenta: number, sesiones: number | undefined): Promise<PaqueteParaHorarioFijo> {
  const paquete = await tx.exigir<PaqueteParaHorarioFijo>(
    `SELECT s.idPaciente, s.sesiones_restantes,
            ${SQL_SALDO_PAQUETE} AS saldo,
            EXISTS (SELECT 1 FROM tbHorarioFijo h WHERE h.idVenta = v.idVenta) AS tiene_horario_fijo
     FROM vwSesionesVenta s
     JOIN tbVenta v ON v.idVenta = s.idVenta
     WHERE s.idVenta = ? FOR UPDATE`,
    [idVenta],
    'No se encontró un paquete con sesiones para esa venta',
  )
  if (paquete.saldo > 0) {
    throw AppError.conflict('El horario fijo solo se puede agendar con el paquete pagado por completo')
  }
  if (paquete.tieneHorarioFijo) throw AppError.conflict('Este paquete ya tiene un horario fijo')
  if (paquete.sesionesRestantes < 2) throw AppError.conflict('Al paquete le quedan menos de 2 sesiones por agendar')
  if (sesiones !== undefined && sesiones > paquete.sesionesRestantes) {
    throw AppError.campoInvalido('sesiones', `Al paquete solo le quedan ${paquete.sesionesRestantes} sesiones`)
  }
  return paquete
}

/**
 * Agenda de una vez las sesiones de un paquete pagado: una por semana, el mismo día y a la misma hora.
 * Cada semana pasa por las mismas reglas que una cita suelta. Todo o nada: si en alguna semana el horario
 * no está libre (lleno, fuera de atención...), no se agenda nada y se avisa en cuáles fechas para elegir otro día u hora.
 * No se revisan feriados: si cae uno, esa cita se reprograma como cualquier otra.
 */
export async function crear(datos: HorarioFijoDto, idUsuario: number): Promise<Resultado> {
  const dia = diaDeSemana(datos.fecha)
  if (dia === 7) throw AppError.campoInvalido('fecha', 'No se atiende los domingos')

  return withTransaction(async (tx) => {
    const paquete = await exigirPaqueteListo(tx, datos.idVenta, datos.sesiones)
    const cantidad = datos.sesiones ?? paquete.sesionesRestantes
    const hora = normalizarHora(datos.hora)

    const creadas: { idCita: number; fecha: string }[] = []
    const conflictos: string[] = []
    for (let semana = 0; semana < cantidad; semana++) {
      const fecha = sumarDias(datos.fecha, semana * 7)
      try {
        const idCita = await agendarEnTransaccion(tx, { idVenta: datos.idVenta, idFisioterapeuta: datos.idFisioterapeuta, fecha, hora }, idUsuario)
        creadas.push({ idCita, fecha })
      } catch (error) {
        // Se revisan todas las semanas para avisar todas las fechas ocupadas de una vez
        if (!(error instanceof AppError) || error.status >= 500) throw error
        conflictos.push(`${formatearFecha(fecha)} (${error.message})`)
      }
    }
    // Al lanzar el error se deshace lo ya agendado en esta transacción
    if (conflictos.length > 0) {
      throw AppError.conflict(`Ese horario no está libre todas las semanas: ${conflictos.join('; ')}. Elige otro día u hora.`)
    }

    const { insertId } = await tx.query<ResultadoEscritura>('INSERT INTO tbHorarioFijo SET ?', [
      {
        idVenta: datos.idVenta,
        idPaciente: paquete.idPaciente,
        idFisioterapeuta: datos.idFisioterapeuta,
        dia_semana: dia,
        hora,
        fecha_inicio: creadas[0].fecha,
        sesiones_programadas: creadas.length,
        idUsuarioRegistro: idUsuario,
      },
    ])
    await tx.query('UPDATE tbCita SET idHorarioFijo = ? WHERE idCita IN (?)', [insertId, creadas.map((c) => c.idCita)])
    // La numeración la fija la base (renumera por fecha): se devuelve ya definitiva
    const agendadas = await tx.select<Resultado['creadas'][number]>(
      'SELECT idCita, fecha, numero_sesion FROM tbCita WHERE idHorarioFijo = ? ORDER BY fecha',
      [insertId],
    )
    return { idHorarioFijo: insertId, creadas: agendadas }
  })
}
