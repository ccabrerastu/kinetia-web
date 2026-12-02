import { z } from 'zod'
import { MAX_DIAS_AGENDA, MAX_SESIONES_HORARIO_FIJO } from '../config/negocio'
import { diasEntre } from '../utils/fechas'
import { fechaSchema, horaSchema, idSchema, textoOpcionalSchema } from './comunes.schema'

export const horarioCitaSchema = z.object({
  idFisioterapeuta: idSchema,
  fecha: fechaSchema,
  hora: horaSchema,
})

export const agendarCitaSchema = horarioCitaSchema
  .extend({
    idVenta: idSchema.optional(),
    idSesionGratis: idSchema.optional(),
    idCitaOrigen: idSchema.optional(),
  })
  .refine((datos) => (datos.idVenta === undefined) !== (datos.idSesionGratis === undefined), {
    message: 'Indica el paquete (idVenta) o la sesión gratis (idSesionGratis), pero no ambos',
  })

export const horarioFijoSchema = horarioCitaSchema.extend({
  idVenta: idSchema,
  sesiones: z.coerce.number().int('Indica un número entero').min(2, 'Un horario fijo necesita al menos 2 sesiones').max(MAX_SESIONES_HORARIO_FIJO).optional(),
})

export const cancelarCitaSchema = z.object({
  idMotivoCancelacion: idSchema,
  observacion: textoOpcionalSchema('La observación', 255),
})

export const reprogramarCitaSchema = horarioCitaSchema.extend({
  idMotivoCancelacion: idSchema,
})

export const asistenciaCitaSchema = z.object({
  estado: z.enum(['asistio', 'no_asistio'], { error: 'El estado debe ser "asistio" o "no_asistio"' }),
  observacion: textoOpcionalSchema('La observación', 500),
})

export const agendaSchema = z
  .object({ desde: fechaSchema, hasta: fechaSchema })
  .refine(({ desde, hasta }) => hasta >= desde, { message: 'La fecha final no puede ser anterior a la inicial' })
  .refine(({ desde, hasta }) => diasEntre(desde, hasta) < MAX_DIAS_AGENDA, {
    message: `El rango no puede superar ${MAX_DIAS_AGENDA} días`,
  })

export const cuposSchema = z.object({ fecha: fechaSchema })

export const buscarSesionesSchema = z
  .object({
    idPaciente: idSchema.optional(),
    buscar: z.string().trim().min(2, 'Escribe al menos 2 letras para buscar').max(100).optional(),
    soloDisponibles: z
      .enum(['true', 'false'])
      .default('true')
      .transform((valor) => valor === 'true'),
  })
  .refine((datos) => datos.idPaciente !== undefined || datos.buscar !== undefined, {
    message: 'Indica el paciente (idPaciente) o un texto para buscar',
  })

export type HorarioCitaDto = z.infer<typeof horarioCitaSchema>
export type HorarioFijoDto = z.infer<typeof horarioFijoSchema>
export type AgendarCitaDto = z.infer<typeof agendarCitaSchema>
export type ReprogramarCitaDto = z.infer<typeof reprogramarCitaSchema>
export type CancelarCitaDto = z.infer<typeof cancelarCitaSchema>
export type AsistenciaCitaDto = z.infer<typeof asistenciaCitaSchema>
export type AgendaDto = z.infer<typeof agendaSchema>
export type BuscarSesionesDto = z.infer<typeof buscarSesionesSchema>
