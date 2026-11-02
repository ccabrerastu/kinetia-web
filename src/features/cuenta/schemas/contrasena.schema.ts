import { z } from 'zod'

/** Lo que se escribe en la ventana: todo texto. */
export interface ContrasenaFormValues {
  contrasenaActual: string
  contrasenaNueva: string
  confirmacion: string
}

/** Reglas iguales a las del servidor (backend/src/schemas/auth.schema.ts), más repetir la nueva. */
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
