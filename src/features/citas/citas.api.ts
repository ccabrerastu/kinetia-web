import { apiFetch } from '@/lib/api'
import type {
  Asistencia,
  AsistenciaMarcada,
  CitaAgendada,
  CitaDeAgenda,
  Cupo,
  SesionGratis,
  SesionPaquete,
  SolicitudCancelacion,
  SolicitudCita,
} from './types'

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

export const cancelarCita = (idCita: number, solicitud: SolicitudCancelacion) =>
  apiFetch<{ idCita: number }>(`/citas/${idCita}/cancelar`, { method: 'POST', body: solicitud })

export const marcarAsistencia = (idCita: number, estado: Asistencia) =>
  apiFetch<AsistenciaMarcada>(`/citas/${idCita}/asistencia`, { method: 'PATCH', body: { estado } })
