import { apiFetch } from '@/lib/api'
import type { ClaveEvaluacion } from './evaluacion'
import type { Evaluacion, HistoriaClinica, ListaHistoria } from './types'

export const listarHistoria = (buscar: string, pagina: number) =>
  apiFetch<ListaHistoria>(`/historia-clinica?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}`)

export const obtenerHistoria = (idPaciente: number) => apiFetch<HistoriaClinica>(`/historia-clinica/${idPaciente}`)

export const obtenerEvaluacion = (idPaciente: number) => apiFetch<Evaluacion | null>(`/historia-clinica/${idPaciente}/evaluacion`)

export const guardarEvaluacion = (idPaciente: number, valores: Record<ClaveEvaluacion, string>) =>
  apiFetch<Evaluacion>(`/historia-clinica/${idPaciente}/evaluacion`, { method: 'PUT', body: valores })
