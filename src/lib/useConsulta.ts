import { useEffect, useRef, useState } from 'react'
import { ApiError } from './api'

export type EstadoConsulta<T> =
  | { estado: 'inactivo' }
  | { estado: 'cargando' }
  | { estado: 'listo'; datos: T }
  | { estado: 'error'; mensaje: string }

interface Respuesta<T> {
  clave: string
  estado: EstadoConsulta<T>
}

export function useConsulta<P, T>(
  parametros: P | null,
  pedir: (parametros: P) => Promise<T>,
  esperaMs = 0,
): EstadoConsulta<T> {
  const clave = parametros === null ? null : JSON.stringify(parametros)
  const [respuesta, setRespuesta] = useState<Respuesta<T> | null>(null)
  const ultimo = useRef({ parametros, pedir })

  useEffect(() => {
    ultimo.current = { parametros, pedir }
  })

  useEffect(() => {
    if (clave === null) return
    let vigente = true
    const temporizador = setTimeout(() => {
      const { parametros: actuales, pedir: pedirActual } = ultimo.current
      if (actuales === null) return
      pedirActual(actuales)
        .then((datos) => {
          if (vigente) setRespuesta({ clave, estado: { estado: 'listo', datos } })
        })
        .catch((error: unknown) => {
          const mensaje = error instanceof ApiError ? error.message : 'No se pudo cargar la información.'
          if (vigente) setRespuesta({ clave, estado: { estado: 'error', mensaje } })
        })
    }, esperaMs)
    return () => {
      vigente = false
      clearTimeout(temporizador)
    }
  }, [clave, esperaMs])

  if (clave === null) return { estado: 'inactivo' }
  return respuesta?.clave === clave ? respuesta.estado : { estado: 'cargando' }
}
