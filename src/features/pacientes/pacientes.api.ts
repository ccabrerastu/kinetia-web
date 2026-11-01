import { apiFetch } from '@/lib/api'
import type { PacienteDatos } from './schemas/paciente.schema'
import type { Paciente } from './types'

export const registrarPaciente = (datos: PacienteDatos) =>
  apiFetch<Paciente>('/pacientes', { method: 'POST', body: datos })

/** Busca por nombre, apellido o DNI (cada palabra puede estar en cualquiera de ellos). */
export const buscarPacientes = (texto: string) =>
  apiFetch<Paciente[]>(`/pacientes?buscar=${encodeURIComponent(texto)}&limit=8`)
