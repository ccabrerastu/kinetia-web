import { apiFetch } from '@/lib/api'
import type {
  Asistencia,
  AsistenciaMarcada,
  CitaAgendada,
  CitaDeAgenda,
  Cupo,
  HorarioFijoCreado,
  SesionGratis,
  SesionPaquete,
  SolicitudCancelacion,
  SolicitudCita,
  SolicitudHorarioFijo,
} from './types'

export const obtenerCupos = (fecha: string) => apiFetch<Cupo[]>(`/citas/cupos?fecha=${fecha}`)

export const obtenerSesiones = (idPaciente: number) =>
  apiFetch<SesionPaquete[]>(`/citas/sesiones?idPaciente=${idPaciente}`)

export const obtenerSesionesGratis = (idPaciente: number) =>
  apiFetch<SesionGratis[]>(`/citas/sesiones-gratis?idPaciente=${idPaciente}`)

export const obtenerAgenda = (desde: string, hasta: string) =>
  apiFetch<CitaDeAgenda[]>(`/citas/agenda?desde=${desde}&hasta=${hasta}`)

export const agendarCita = (solicitud: SolicitudCita) =>
  apiFetch<CitaAgendada>('/citas', { method: 'POST', body: solicitud })

export const cancelarCita = (idCita: number, solicitud: SolicitudCancelacion) =>
  apiFetch<{ idCita: number }>(`/citas/${idCita}/cancelar`, { method: 'POST', body: solicitud })

export const marcarAsistencia = (idCita: number, estado: Asistencia, observacion?: string) =>
  apiFetch<AsistenciaMarcada>(`/citas/${idCita}/asistencia`, { method: 'PATCH', body: { estado, observacion } })

/** Reprogramar pide el nuevo horario y el motivo (el mismo catálogo que al cancelar). */
export const reprogramarCita = (idCita: number, solicitud: Pick<SolicitudCita, 'idFisioterapeuta' | 'fecha' | 'hora'> & { idMotivoCancelacion: number }) =>
  apiFetch<CitaDeAgenda>(`/citas/${idCita}/reprogramar`, { method: 'POST', body: solicitud })

export const agendarHorarioFijo = (solicitud: SolicitudHorarioFijo) =>
  apiFetch<HorarioFijoCreado>('/citas/horario-fijo', { method: 'POST', body: solicitud })
