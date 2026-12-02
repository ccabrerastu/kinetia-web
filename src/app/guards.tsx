import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PantallaCarga } from '@/components/PantallaCarga'
import { useAuth } from '@/features/auth/context/auth-context'
import { ROL_ADMIN } from '@/features/auth/roles'

interface EstadoNavegacion {
  from?: { pathname: string; search?: string }
}

export function RutaPrivada() {
  const { sesion } = useAuth()
  const location = useLocation()

  if (sesion.estado === 'cargando') return <PantallaCarga />
  if (sesion.estado === 'anonimo') return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

export function RutaPublica() {
  const { sesion } = useAuth()
  const origen = (useLocation().state as EstadoNavegacion | null)?.from

  if (sesion.estado === 'cargando') return <PantallaCarga />
  if (sesion.estado === 'autenticado') return <Navigate to={origen ? `${origen.pathname}${origen.search ?? ''}` : '/'} replace />
  return <Outlet />
}

export function RutaAdmin() {
  const { sesion } = useAuth()

  if (sesion.estado !== 'autenticado' || sesion.usuario.rol !== ROL_ADMIN) return <Navigate to="/" replace />
  return <Outlet />
}
