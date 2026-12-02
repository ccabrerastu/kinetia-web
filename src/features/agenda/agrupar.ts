import type { CitaDeAgenda } from '@/features/citas/types'
import type { HorarioAtencion } from '@/features/catalogos/types'
import { sumarDias } from '@/lib/fechas'
import { formatearHora } from '@/lib/texto'

export interface DiaDeAgenda {
  fecha: string
  diaSemana: number
}

export const diasDeLaSemana = (lunes: string): DiaDeAgenda[] =>
  Array.from({ length: 6 }, (_, indice) => ({ fecha: sumarDias(lunes, indice), diaSemana: indice + 1 }))

const claveCelda = (fecha: string, hora: string) => `${fecha} ${formatearHora(hora)}`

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

export const citasDelDia = (citas: CitaDeAgenda[], fecha: string) => citas.filter((cita) => cita.fecha === fecha).length

export const horasDeAtencion = (horarios: HorarioAtencion[]) =>
  [...new Set(horarios.map((horario) => formatearHora(horario.horaInicio)))].sort()

export const capacidadDe = (horarios: HorarioAtencion[], diaSemana: number, hora: string) =>
  horarios.find((horario) => horario.diaSemana === diaSemana && formatearHora(horario.horaInicio) === hora)?.capacidad ?? null
