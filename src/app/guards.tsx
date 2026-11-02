import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PantallaCarga } from '@/components/PantallaCarga'
import { useAuth } from '@/features/auth/context/auth-context'
import { ROL_ADMIN } from '@/features/auth/roles'

interface EstadoNavegacion {
  from?: { pathname: string; search?: string }
}

/** Deja pasar solo a usuarios con sesión; el resto va al login y regresa luego a donde iba. */
export function RutaPrivada() {
  const { sesion } = useAuth()
  const location = useLocation()

  if (sesion.estado === 'cargando') return <PantallaCarga />
  if (sesion.estado === 'anonimo') return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

/** Rutas como el login: si ya hay sesión, no tiene sentido mostrarlas; se vuelve a la pantalla que se quería abrir. */
export function RutaPublica() {
  const { sesion } = useAuth()
  const origen = (useLocation().state as EstadoNavegacion | null)?.from

  if (sesion.estado === 'cargando') return <PantallaCarga />
  if (sesion.estado === 'autenticado') return <Navigate to={origen ? `${origen.pathname}${origen.search ?? ''}` : '/'} replace />
  return <Outlet />
}

/** Pantallas solo para administradores: a quien no lo es se le devuelve al inicio. Va dentro de `RutaPrivada`. */
export function RutaAdmin() {
  const { sesion } = useAuth()

  if (sesion.estado !== 'autenticado' || sesion.usuario.rol !== ROL_ADMIN) return <Navigate to="/" replace />
  return <Outlet />
}
