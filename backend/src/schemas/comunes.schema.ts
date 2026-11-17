import { z } from 'zod'
import { esFechaReal } from '../utils/fechas'

export const idSchema = z.coerce
  .number({ error: 'Identificador inválido' })
  .int('Identificador inválido')
  .positive('Identificador inválido')

export const fechaSchema = z
  .string({ error: 'La fecha es obligatoria' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (AAAA-MM-DD)')
  .refine(esFechaReal, 'La fecha no existe')

export const horaSchema = z
  .string({ error: 'La hora es obligatoria' })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Formato de hora inválido (HH:MM)')

export const textoSchema = (campo: string, max: number) =>
  z
    .string({ error: `${campo} es obligatorio` })
    .trim()
    .min(1, `${campo} es obligatorio`)
    .max(max, `${campo} admite hasta ${max} caracteres`)

export const textoOpcionalSchema = (campo: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${campo} admite hasta ${max} caracteres`)
    .optional()
    .transform((valor) => valor || undefined)

/** Solo letras (con tildes y ñ), espacios, punto, apóstrofe y guion. */
export const nombrePersonaSchema = (campo: string) =>
  textoSchema(campo, 100)
    .min(2, `${campo} debe tener al menos 2 letras`)
    .regex(/^[\p{L}][\p{L}\s.'-]*$/u, `${campo} solo puede tener letras`)

/** Búsqueda por texto. */
export const busquedaSchema = z.object({
  /** Nombre, apellido o DNI (vacío = todos). */
  buscar: z.string().trim().max(100).default(''),
})

/** Búsqueda por texto y número de página, para las listas paginadas. */
export const busquedaPaginadaSchema = busquedaSchema.extend({
  pagina: z.coerce.number().int().min(1, 'La página empieza en 1').default(1),
})

export type BusquedaDto = z.infer<typeof busquedaSchema>
export type BusquedaPaginadaDto = z.infer<typeof busquedaPaginadaSchema>
