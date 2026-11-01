import { z } from 'zod'
import { idSchema, textoOpcionalSchema } from './comunes.schema'
import { horarioCitaSchema } from './cita.schema'

export const crearVentaSchema = z.object({
  idPaciente: idSchema,
  idPaquete: idSchema,
  /** Venta del primer abono, solo para registrar el segundo abono. */
  idVentaOrigen: idSchema.optional(),
  idOrigenPrecio: idSchema,
  /** Empresa del convenio, solo si el origen del precio lo requiere. */
  idConvenio: idSchema.optional(),
  montoPagado: z.coerce
    .number({ error: 'El monto debe ser un número' })
    .positive('El monto debe ser mayor a 0')
    .max(99999.99, 'El monto es demasiado alto')
    .transform((monto) => Math.round(monto * 100) / 100),
  idMedioPago: idSchema,
  idPatologias: z.array(idSchema).max(20, 'Demasiadas patologías').default([]),
  motivoOtros: textoOpcionalSchema('El detalle de "Otros"', 255),
  /** Primera cita del paquete; obligatoria en la primera venta. */
  primeraCita: horarioCitaSchema.optional(),
})

export type CrearVentaDto = z.infer<typeof crearVentaSchema>
