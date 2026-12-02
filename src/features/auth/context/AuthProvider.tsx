import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { configurarSesionApi } from '@/lib/api'
import { iniciarSesion as iniciarSesionApi, obtenerPerfil } from '../auth.api'
import type { LoginValues } from '../schemas/login.schema'
import { CLAVE_TOKEN, tokenStorage } from '../token-storage'
import type { EstadoSesion } from '../types'
import { AuthContext, type AuthContextValue } from './auth-context'

const ANONIMO: EstadoSesion = { estado: 'anonimo', usuario: null }
const CARGANDO: EstadoSesion = { estado: 'cargando', usuario: null }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<EstadoSesion>(() => (tokenStorage.obtener() ? CARGANDO : ANONIMO))

  const cerrarSesion = useCallback(() => {
    tokenStorage.limpiar()
    setSesion(ANONIMO)
  }, [])

  const iniciarSesion = useCallback(async (credenciales: LoginValues) => {
    const { token, usuario } = await iniciarSesionApi(credenciales)
    tokenStorage.guardar(token)
    setSesion({ estado: 'autenticado', usuario })
    return usuario
  }, [])

  useEffect(() => {
    configurarSesionApi({ obtenerToken: tokenStorage.obtener, alExpirarSesion: cerrarSesion })
    if (!tokenStorage.obtener()) return

    let activo = true
    obtenerPerfil()
      .then((usuario) => {
        if (activo) setSesion({ estado: 'autenticado', usuario })
      })
      .catch(() => {
        if (activo) cerrarSesion()
      })
    return () => {
      activo = false
    }
  }, [cerrarSesion])

  useEffect(() => {
    const alCambiarAlmacenamiento = (evento: StorageEvent) => {
      const afectaAlToken = evento.key === null || evento.key === CLAVE_TOKEN
      if (afectaAlToken && !tokenStorage.obtener()) cerrarSesion()
    }
    window.addEventListener('storage', alCambiarAlmacenamiento)
    return () => window.removeEventListener('storage', alCambiarAlmacenamiento)
  }, [cerrarSesion])

  const valor = useMemo<AuthContextValue>(
    () => ({ sesion, iniciarSesion, cerrarSesion }),
    [sesion, iniciarSesion, cerrarSesion],
  )
  return <AuthContext value={valor}>{children}</AuthContext>
}
