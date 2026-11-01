import { apiFetch } from '@/lib/api'
import type { PacienteDatos } from './schemas/paciente.schema'
import type { Paciente } from './types'

export const registrarPaciente = (datos: PacienteDatos) =>
  apiFetch<Paciente>('/pacientes', { method: 'POST', body: datos })

export const obtenerPaciente = (idPaciente: number) => apiFetch<Paciente>(`/pacientes/${idPaciente}`)

/** Busca por nombre, apellido o DNI (cada palabra puede estar en cualquiera de ellos). */
export const buscarPacientes = (texto: string) =>
  apiFetch<Paciente[]>(`/pacientes?buscar=${encodeURIComponent(texto)}&limit=8`)
