import { z } from 'zod'
import { textoSchema } from './comunes.schema'

export const loginSchema = z.object({
  usuario: textoSchema('El usuario', 50),
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria')
    .max(100, 'La contraseña es demasiado larga'),
})

export const cambiarContrasenaSchema = z
  .object({
    contrasenaActual: z.string({ error: 'Ingresa tu contraseña actual' }).min(1, 'Ingresa tu contraseña actual').max(100),
    contrasenaNueva: z
      .string({ error: 'Ingresa la nueva contraseña' })
      .min(8, 'La nueva contraseña debe tener al menos 8 caracteres')
      .max(100, 'La contraseña es demasiado larga'),
  })
  .refine((datos) => datos.contrasenaNueva !== datos.contrasenaActual, {
    path: ['contrasenaNueva'],
    message: 'La nueva contraseña debe ser distinta de la actual',
  })

export type LoginDto = z.infer<typeof loginSchema>
export type CambiarContrasenaDto = z.infer<typeof cambiarContrasenaSchema>
