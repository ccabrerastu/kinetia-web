import { createContext, useContext } from 'react'
import type { LoginValues } from '../schemas/login.schema'
import type { EstadoSesion, Usuario } from '../types'

export interface AuthContextValue {
  sesion: EstadoSesion
  iniciarSesion: (credenciales: LoginValues) => Promise<Usuario>
  cerrarSesion: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return contexto
}
