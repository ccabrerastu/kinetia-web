import { apiFetch } from '@/lib/api'

interface CambioContrasena {
  contrasenaActual: string
  contrasenaNueva: string
}

export const cambiarContrasena = (cambio: CambioContrasena) =>
  apiFetch<{ ok: boolean }>('/auth/password', { method: 'PATCH', body: cambio })
