import { z } from 'zod'
import { nombrePersona } from '@/lib/validaciones'

/** Valores del formulario: todo llega como texto desde los campos. */
export interface UsuarioFormValues {
  nombres: string
  apellidos: string
  usuario: string
  idRol: string
  password: string
  confirmacion: string
}

/** Reglas iguales a las del servidor (backend/src/schemas/usuario.schema.ts), más repetir la contraseña. */
export const usuarioSchema = z
  .object({
    nombres: nombrePersona('los nombres'),
    apellidos: nombrePersona('los apellidos'),
    usuario: z.string().regex(/^[a-z0-9._-]{4,50}$/, 'De 4 a 50 caracteres: minúsculas, números, punto o guion'),
    idRol: z.string().min(1, 'Selecciona el rol').transform(Number),
    password: z.string().min(8, 'Debe tener al menos 8 caracteres').max(100, 'No puede superar los 100 caracteres'),
    confirmacion: z.string().min(1, 'Repite la contraseña'),
  })
  .superRefine((datos, ctx) => {
    if (datos.confirmacion && datos.confirmacion !== datos.password) {
      ctx.addIssue({ code: 'custom', path: ['confirmacion'], message: 'Las contraseñas no coinciden' })
    }
  })

export type UsuarioDatos = z.output<typeof usuarioSchema>
