import { z } from 'zod'
import { idSchema, nombrePersonaSchema } from './comunes.schema'

export const crearUsuarioSchema = z.object({
  nombres: nombrePersonaSchema('Los nombres'),
  apellidos: nombrePersonaSchema('Los apellidos'),
  usuario: z
    .string({ error: 'El usuario es obligatorio' })
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{4,50}$/, 'El usuario debe tener de 4 a 50 caracteres (letras, números, punto, guion)'),
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(100, 'La contraseña es demasiado larga'),
  idRol: idSchema,
})

export type CrearUsuarioDto = z.infer<typeof crearUsuarioSchema>
