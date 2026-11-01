import { apiFetch } from '@/lib/api'
import type { CitaAgendada, CitaDeAgenda, Cupo, SesionGratis, SesionPaquete, SolicitudCita } from './types'

export const obtenerCupos = (fecha: string) => apiFetch<Cupo[]>(`/citas/cupos?fecha=${fecha}`)

/** Paquetes del paciente que todavía tienen sesiones. */
export const obtenerSesiones = (idPaciente: number) =>
  apiFetch<SesionPaquete[]>(`/citas/sesiones?idPaciente=${idPaciente}`)

/** Sesiones gratis del paciente que aún no se canjearon ni vencieron. */
export const obtenerSesionesGratis = (idPaciente: number) =>
  apiFetch<SesionGratis[]>(`/citas/sesiones-gratis?idPaciente=${idPaciente}`)

/** Citas no canceladas entre dos fechas (AAAA-MM-DD), ordenadas por día y hora. */
export const obtenerAgenda = (desde: string, hasta: string) =>
  apiFetch<CitaDeAgenda[]>(`/citas/agenda?desde=${desde}&hasta=${hasta}`)

export const agendarCita = (solicitud: SolicitudCita) =>
  apiFetch<CitaAgendada>('/citas', { method: 'POST', body: solicitud })
