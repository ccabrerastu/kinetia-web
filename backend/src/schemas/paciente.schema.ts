import { z } from 'zod'
import { hoyISO } from '../utils/fechas'
import { busquedaPaginadaSchema, fechaSchema, idSchema, nombrePersonaSchema } from './comunes.schema'

export const crearPacienteSchema = z.object({
  nombres: nombrePersonaSchema('Los nombres'),
  apellidos: nombrePersonaSchema('Los apellidos'),
  dni: z
    .string({ error: 'El DNI es obligatorio' })
    .trim()
    .regex(/^\d{8,15}$/, 'El DNI debe tener entre 8 y 15 dígitos'),
  fechaNacimiento: fechaSchema
    .refine((fecha) => fecha >= '1900-01-01', 'La fecha de nacimiento no es válida')
    .refine((fecha) => fecha <= hoyISO(), 'La fecha de nacimiento no puede ser futura'),
  telefono: z
    .string({ error: 'El teléfono es obligatorio' })
    .trim()
    .regex(/^\d{9,15}$/, 'El teléfono debe tener entre 9 y 15 dígitos'),
  genero: z.enum(['femenino', 'masculino', 'otro'], { error: 'Selecciona un género válido' }),
  idCanalCaptacion: idSchema,
})

export const buscarPacientesSchema = z.object({
  buscar: z.string().trim().max(100).default(''),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

/** Estados de la lista de Pacientes (los calcula la vista vwPacienteResumen). */
export const ESTADOS_PACIENTE = ['En tratamiento', 'Inactivo', 'Sin pagos'] as const

export const listaPacientesSchema = busquedaPaginadaSchema.extend({
  /** Si falta, se listan todos. */
  estado: z.enum(ESTADOS_PACIENTE, { error: 'El estado no es válido' }).optional(),
  /** Solo los que ya tienen su sesión gratis disponible, o los que están por ganarla. */
  gratis: z.enum(['disponible', 'por_ganar'], { error: 'El filtro de sesión gratis no es válido' }).optional(),
})

export type CrearPacienteDto = z.infer<typeof crearPacienteSchema>
export type BuscarPacientesDto = z.infer<typeof buscarPacientesSchema>
export type ListaPacientesDto = z.infer<typeof listaPacientesSchema>
