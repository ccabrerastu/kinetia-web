import { z } from 'zod'
import { hoyISO } from '@/lib/texto'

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
  fuente: z.string().min(1, 'Elige el paquete o la sesión gratis a usar'),
})

export type CitaEntrada = z.input<typeof citaSchema>
