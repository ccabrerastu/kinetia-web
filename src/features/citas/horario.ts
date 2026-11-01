import type { ValoresHorario } from './types'

/** Cambiar un campo del horario obliga a rehacer otro: las horas disponibles dependen de la fecha. */
export const AL_CAMBIAR_HORARIO: Partial<Record<keyof ValoresHorario, Partial<ValoresHorario>>> = {
  fecha: { hora: '' },
}
