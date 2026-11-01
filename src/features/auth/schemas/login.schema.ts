import { z } from 'zod'

export const loginSchema = z.object({
  usuario: z
    .string()
    .trim()
    .min(1, 'Ingresa tu usuario')
    .max(50, 'El usuario no puede superar los 50 caracteres'),
  password: z
    .string()
    .min(1, 'Ingresa tu contraseña')
    .max(100, 'La contraseña no puede superar los 100 caracteres'),
})

export type LoginValues = z.infer<typeof loginSchema>
