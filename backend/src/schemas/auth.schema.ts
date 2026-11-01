import { z } from 'zod'
import { textoSchema } from './comunes.schema'

export const loginSchema = z.object({
  usuario: textoSchema('El usuario', 50),
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria')
    .max(100, 'La contraseña es demasiado larga'),
})

export type LoginDto = z.infer<typeof loginSchema>
