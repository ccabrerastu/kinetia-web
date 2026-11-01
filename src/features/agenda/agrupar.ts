import type { CitaDeAgenda } from '@/features/citas/types'
import type { HorarioAtencion } from '@/features/catalogos/types'
import { sumarDias } from '@/lib/fechas'
import { formatearHora } from '@/lib/texto'

/** Un día de la semana que se atiende (1 = lunes ... 6 = sábado). */
export interface DiaDeAgenda {
  fecha: string
  diaSemana: number
}

export const diasDeLaSemana = (lunes: string): DiaDeAgenda[] =>
  Array.from({ length: 6 }, (_, indice) => ({ fecha: sumarDias(lunes, indice), diaSemana: indice + 1 }))

const claveCelda = (fecha: string, hora: string) => `${fecha} ${formatearHora(hora)}`

/** Citas organizadas por día y hora, para encontrar enseguida las de cada celda del calendario. */
export type CitasPorCelda = Map<string, CitaDeAgenda[]>

export function agruparCitas(citas: CitaDeAgenda[]): CitasPorCelda {
  const porCelda: CitasPorCelda = new Map()
  for (const cita of citas) {
    const clave = claveCelda(cita.fecha, cita.hora)
    porCelda.set(clave, [...(porCelda.get(clave) ?? []), cita])
  }
  return porCelda
}

export const citasDe = (porCelda: CitasPorCelda, fecha: string, hora: string) => porCelda.get(claveCelda(fecha, hora)) ?? []

/** Cantidad de citas de un día completo. */
export const citasDelDia = (citas: CitaDeAgenda[], fecha: string) => citas.filter((cita) => cita.fecha === fecha).length

/** Todas las horas en que se atiende algún día de la semana ("08:00", "09:00"...), en orden. */
export const horasDeAtencion = (horarios: HorarioAtencion[]) =>
  [...new Set(horarios.map((horario) => formatearHora(horario.horaInicio)))].sort()

/** Cupos de un día y hora; null si ese día no se atiende a esa hora. */
export const capacidadDe = (horarios: HorarioAtencion[], diaSemana: number, hora: string) =>
  horarios.find((horario) => horario.diaSemana === diaSemana && formatearHora(horario.horaInicio) === hora)?.capacidad ?? null
