import { apiFetch } from '@/lib/api'
import type { PacienteDatos } from './schemas/paciente.schema'
import type { EstadoPaciente, ListaPacientes, Paciente } from './types'

export const registrarPaciente = (datos: PacienteDatos) =>
  apiFetch<Paciente>('/pacientes', { method: 'POST', body: datos })

export const obtenerPaciente = (idPaciente: number) => apiFetch<Paciente>(`/pacientes/${idPaciente}`)

/** Busca por nombre, apellido o DNI (cada palabra puede estar en cualquiera de ellos). */
export const buscarPacientes = (texto: string) =>
  apiFetch<Paciente[]>(`/pacientes?buscar=${encodeURIComponent(texto)}&limit=8`)

/** Una página de pacientes con su resumen (12 por página); se filtra por nombre o DNI y, si se indica, por estado. */
export const listarPacientes = (buscar: string, pagina: number, estado?: EstadoPaciente) =>
  apiFetch<ListaPacientes>(
    `/pacientes/resumen?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}${estado ? `&estado=${encodeURIComponent(estado)}` : ''}`,
  )
