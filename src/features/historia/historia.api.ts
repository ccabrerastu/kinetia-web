import { apiFetch } from '@/lib/api'
import type { ClaveEvaluacion } from './evaluacion'
import type { Evaluacion, HistoriaClinica, ListaHistoria } from './types'

/** Una página de pacientes (12 por página); `buscar` filtra por nombre, apellido o DNI. */
export const listarHistoria = (buscar: string, pagina: number) =>
  apiFetch<ListaHistoria>(`/historia-clinica?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}`)

export const obtenerHistoria = (idPaciente: number) => apiFetch<HistoriaClinica>(`/historia-clinica/${idPaciente}`)

/** Solo la evaluación del paciente (sin el resto de su historia); null si todavía no se ha llenado. */
export const obtenerEvaluacion = (idPaciente: number) => apiFetch<Evaluacion | null>(`/historia-clinica/${idPaciente}/evaluacion`)

/** Guarda la evaluación completa del paciente (la crea o la reemplaza); un campo en blanco queda sin llenar. */
export const guardarEvaluacion = (idPaciente: number, valores: Record<ClaveEvaluacion, string>) =>
  apiFetch<Evaluacion>(`/historia-clinica/${idPaciente}/evaluacion`, { method: 'PUT', body: valores })
