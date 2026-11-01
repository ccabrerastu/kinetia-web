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

/**
 * Pide datos al servidor cada vez que cambia `clave` y descarta las respuestas atrasadas.
 * Si `clave` es null no pide nada (el estado queda "inactivo"). `esperaMs` retrasa la petición
 * mientras el usuario sigue escribiendo.
 */
export function useConsulta<T>(clave: string | null, pedir: () => Promise<T>, esperaMs = 0): EstadoConsulta<T> {
  const [respuesta, setRespuesta] = useState<Respuesta<T> | null>(null)
  const pedirActual = useRef(pedir)

  useEffect(() => {
    pedirActual.current = pedir // `pedir` cambia en cada render; lo único que dispara una consulta nueva es la clave
  })

  useEffect(() => {
    if (clave === null) return
    let vigente = true
    const temporizador = setTimeout(() => {
      pedirActual
        .current()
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
  // Mientras no llegue la respuesta de la clave actual se muestra "cargando": nunca datos de otra consulta.
  return respuesta?.clave === clave ? respuesta.estado : { estado: 'cargando' }
}
