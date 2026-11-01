import { useCallback, useEffect, useState } from 'react'
import { apiFetch, ApiError } from '@/lib/api'
import type { Catalogos } from './types'

type Estado =
  | { estado: 'cargando' }
  | { estado: 'listo'; catalogos: Catalogos }
  | { estado: 'error'; mensaje: string }

let pendiente: Promise<Catalogos> | null = null

function cargarCatalogos(): Promise<Catalogos> {
  pendiente ??= apiFetch<Catalogos>('/catalogos').catch((error: unknown) => {
    pendiente = null 
    throw error
  })
  return pendiente
}

export function useCatalogos() {
  const [estado, setEstado] = useState<Estado>({ estado: 'cargando' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true
    cargarCatalogos()
      .then((catalogos) => {
        if (activo) setEstado({ estado: 'listo', catalogos })
      })
      .catch((error: unknown) => {
        const mensaje = error instanceof ApiError ? error.message : 'No se pudieron cargar las opciones.'
        if (activo) setEstado({ estado: 'error', mensaje })
      })
    return () => {
      activo = false
    }
  }, [intento])

  const reintentar = useCallback(() => {
    setEstado({ estado: 'cargando' })
    setIntento((actual) => actual + 1)
  }, [])

  return { ...estado, reintentar }
}
