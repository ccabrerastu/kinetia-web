import { apiFetch } from '@/lib/api'
import type { LoginValues } from './schemas/login.schema'
import type { LoginResponse, Usuario } from './types'

export const iniciarSesion = (credenciales: LoginValues) =>
  apiFetch<LoginResponse>('/auth/login', { method: 'POST', body: credenciales })

export const obtenerPerfil = () => apiFetch<Usuario>('/auth/me')
