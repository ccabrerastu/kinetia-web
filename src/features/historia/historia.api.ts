import { apiFetch } from '@/lib/api'
import type { HistoriaClinica, ListaHistoria } from './types'

/** Una página de pacientes (12 por página); `buscar` filtra por nombre, apellido o DNI. */
export const listarHistoria = (buscar: string, pagina: number) =>
  apiFetch<ListaHistoria>(`/historia-clinica?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}`)

export const obtenerHistoria = (idPaciente: number) => apiFetch<HistoriaClinica>(`/historia-clinica/${idPaciente}`)
