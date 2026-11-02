import { z } from 'zod'

/** Nombres o apellidos de una persona: solo letras (con tildes y ñ), espacios, punto, apóstrofe y guion. */
export const nombrePersona = (campo: string) =>
  z
    .string()
    .trim()
    .min(1, `Ingresa ${campo}`)
    .min(2, 'Debe tener al menos 2 letras')
    .max(100, 'Máximo 100 caracteres')
    .regex(/^[\p{L}][\p{L}\s.'-]*$/u, 'Solo puede tener letras')
