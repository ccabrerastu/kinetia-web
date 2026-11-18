import { z } from 'zod'
import { hoyISO } from '@/lib/texto'

/** Lo que falta cuando el paciente tiene sesiones pero no se eligió ninguna. */
export const FALTA_FUENTE = 'Elige el paquete o la sesión gratis a usar'

export const horarioSchema = z.object({
  idFisioterapeuta: z.string().min(1, 'Selecciona quién atenderá'),
  fecha: z
    .string()
    .min(1, 'Elige la fecha de la cita')
    .refine((fecha) => fecha >= hoyISO(), 'La fecha no puede ser anterior a hoy'),
  hora: z.string().min(1, 'Elige la hora de la cita'),
})

export const citaSchema = horarioSchema.extend({
  idPaciente: z.string().min(1, 'Selecciona al paciente'),
  fuente: z.string().min(1, FALTA_FUENTE),
})

export type CitaEntrada = z.input<typeof citaSchema>

/** Cantidad elegida para un horario fijo: un entero de 2 hasta las sesiones que le quedan al paquete. */
export function validarCantidadHorarioFijo(texto: string, maximo: number): string | undefined {
  const cantidad = Number(texto)
  if (!texto.trim() || !Number.isInteger(cantidad)) return 'Indica cuántas sesiones agendar'
  if (cantidad < 2) return 'Un horario fijo necesita al menos 2 sesiones'
  if (cantidad > maximo) return `Al paquete solo le quedan ${maximo} sesiones`
}
