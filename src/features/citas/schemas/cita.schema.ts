import { z } from 'zod'
import { hoyISO } from '@/lib/texto'

/** Reglas del formulario de cita. Las del servidor (horario, cupo, sesiones) las valida él mismo. */
export const citaSchema = z.object({
  idPaciente: z.string().min(1, 'Selecciona al paciente'),
  fuente: z.string().min(1, 'Elige el paquete o la sesión gratis a usar'),
  idFisioterapeuta: z.string().min(1, 'Selecciona quién atenderá'),
  fecha: z
    .string()
    .min(1, 'Elige la fecha de la cita')
    .refine((fecha) => fecha >= hoyISO(), 'La fecha no puede ser anterior a hoy'),
  hora: z.string().min(1, 'Elige la hora de la cita'),
})

/** Lo que se valida: los campos del formulario más el paciente y la opción elegidos. */
export type CitaEntrada = z.input<typeof citaSchema>
