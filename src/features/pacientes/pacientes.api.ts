import { apiFetch } from '@/lib/api'
import type { PacienteDatos } from './schemas/paciente.schema'
import type { FiltroPaciente } from './estado'
import type { ListaPacientes, Paciente } from './types'

export const registrarPaciente = (datos: PacienteDatos) =>
  apiFetch<Paciente>('/pacientes', { method: 'POST', body: datos })

export const obtenerPaciente = (idPaciente: number) => apiFetch<Paciente>(`/pacientes/${idPaciente}`)

/** Busca por nombre, apellido o DNI (cada palabra puede estar en cualquiera de ellos). */
export const buscarPacientes = (texto: string) =>
  apiFetch<Paciente[]>(`/pacientes?buscar=${encodeURIComponent(texto)}&limit=8`)

/** Cómo viaja cada filtro al servidor: un estado, o la situación de la sesión gratis. */
const PARAMETRO_DEL_FILTRO: Record<FiltroPaciente, string> = {
  'En tratamiento': 'estado=En tratamiento',
  Inactivo: 'estado=Inactivo',
  'Sin pagos': 'estado=Sin pagos',
  'Sesión gratis disponible': 'gratis=disponible',
  'Por ganarla': 'gratis=por_ganar',
}

/** Una página de pacientes con su resumen (12 por página); se busca por nombre o DNI y se puede filtrar. */
export const listarPacientes = (buscar: string, pagina: number, filtro?: FiltroPaciente) => {
  const extra = filtro ? `&${PARAMETRO_DEL_FILTRO[filtro].split('=').map(encodeURIComponent).join('=')}` : ''
  return apiFetch<ListaPacientes>(`/pacientes/resumen?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}${extra}`)
}
