import { apiFetch } from '@/lib/api'
import type { SolicitudUsuario, UsuarioCreado } from './types'

export const crearUsuario = (solicitud: SolicitudUsuario) =>
  apiFetch<UsuarioCreado>('/usuarios', { method: 'POST', body: solicitud })
