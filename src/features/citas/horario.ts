import type { ValoresHorario } from './types'

export const AL_CAMBIAR_HORARIO: Partial<Record<keyof ValoresHorario, Partial<ValoresHorario>>> = {
  fecha: { hora: '' },
}
