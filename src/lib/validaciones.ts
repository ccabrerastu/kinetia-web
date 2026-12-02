import { z } from 'zod'

export const nombrePersona = (campo: string) =>
  z
    .string()
    .trim()
    .min(1, `Ingresa ${campo}`)
    .min(2, 'Debe tener al menos 2 letras')
    .max(100, 'Máximo 100 caracteres')
    .regex(/^[\p{L}][\p{L}\s.'-]*$/u, 'Solo puede tener letras')
