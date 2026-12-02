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

interface Resultado {
  idHorarioFijo: number
  creadas: { idCita: number; fecha: string; numeroSesion: number }[]
}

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
        if (!(error instanceof AppError) || error.status >= 500) throw error
        conflictos.push(`${formatearFecha(fecha)} (${error.message})`)
      }
    }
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
    const agendadas = await tx.select<Resultado['creadas'][number]>(
      'SELECT idCita, fecha, numero_sesion FROM tbCita WHERE idHorarioFijo = ? ORDER BY fecha',
      [insertId],
    )
    return { idHorarioFijo: insertId, creadas: agendadas }
  })
}
