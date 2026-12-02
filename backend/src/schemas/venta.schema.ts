import { z } from 'zod'
import { idSchema, textoOpcionalSchema } from './comunes.schema'
import { horarioCitaSchema } from './cita.schema'

export const crearVentaSchema = z.object({
  idPaciente: idSchema,
  idPaquete: idSchema,
  idVentaOrigen: idSchema.optional(),
  idOrigenPrecio: idSchema,
  idConvenio: idSchema.optional(),
  montoPagado: z.coerce
    .number({ error: 'El monto debe ser un número' })
    .nonnegative('El monto no puede ser negativo')
    .max(99999.99, 'El monto es demasiado alto')
    .transform((monto) => Math.round(monto * 100) / 100),
  idMedioPago: idSchema.optional(),
  idPatologias: z.array(idSchema).max(20, 'Demasiadas patologías').default([]),
  motivoOtros: textoOpcionalSchema('El detalle de "Otros"', 255),
  primeraCita: horarioCitaSchema.optional(),
})

export type CrearVentaDto = z.infer<typeof crearVentaSchema>
