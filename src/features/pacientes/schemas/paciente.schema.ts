import { z } from 'zod'
import { hoyISO } from '@/lib/texto'

const nombrePersona = (campo: string) =>
  z
    .string()
    .trim()
    .min(1, `Ingresa ${campo}`)
    .min(2, 'Debe tener al menos 2 letras')
    .max(100, 'Máximo 100 caracteres')
    .regex(/^[\p{L}][\p{L}\s.'-]*$/u, 'Solo puede tener letras')

/** Valores del formulario: todo llega como texto desde los campos. */
export interface PacienteFormValues {
  nombres: string
  apellidos: string
  dni: string
  fechaNacimiento: string
  telefono: string
  genero: string
  idCanalCaptacion: string
}

/** Reglas iguales a las del servidor (backend/src/schemas/paciente.schema.ts). */
export const pacienteSchema = z.object({
  nombres: nombrePersona('los nombres'),
  apellidos: nombrePersona('los apellidos'),
  dni: z.string().regex(/^\d{8,15}$/, 'El DNI debe tener entre 8 y 15 dígitos'),
  fechaNacimiento: z
    .string()
    .min(1, 'Ingresa la fecha de nacimiento')
    .refine((fecha) => fecha >= '1900-01-01', 'La fecha de nacimiento no es válida')
    .refine((fecha) => fecha <= hoyISO(), 'La fecha de nacimiento no puede ser futura'),
  telefono: z.string().regex(/^\d{9,15}$/, 'El teléfono debe tener entre 9 y 15 dígitos'),
  genero: z.enum(['femenino', 'masculino', 'otro'], { error: 'Selecciona el género' }),
  idCanalCaptacion: z.string().min(1, 'Indica cómo se enteró del servicio').transform(Number),
})

export type PacienteDatos = z.output<typeof pacienteSchema>
