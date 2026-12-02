import { z } from 'zod'

export interface ContrasenaFormValues {
  contrasenaActual: string
  contrasenaNueva: string
  confirmacion: string
}

export const contrasenaSchema = z
  .object({
    contrasenaActual: z.string().min(1, 'Ingresa tu contraseña actual'),
    contrasenaNueva: z
      .string()
      .min(8, 'La nueva contraseña debe tener al menos 8 caracteres')
      .max(100, 'La contraseña no puede superar los 100 caracteres'),
    confirmacion: z.string().min(1, 'Repite la nueva contraseña'),
  })
  .superRefine((datos, ctx) => {
    const problema = (campo: keyof ContrasenaFormValues, message: string) => ctx.addIssue({ code: 'custom', path: [campo], message })

    if (datos.contrasenaNueva.length >= 8 && datos.contrasenaNueva === datos.contrasenaActual) {
      problema('contrasenaNueva', 'La nueva contraseña debe ser distinta de la actual')
    }
    if (datos.confirmacion && datos.confirmacion !== datos.contrasenaNueva) {
      problema('confirmacion', 'Las contraseñas no coinciden')
    }
  })
