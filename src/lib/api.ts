const API_URL = import.meta.env.VITE_API_URL ?? '/api'

const MENSAJE_SIN_SERVIDOR = 'No se pudo conectar con el servidor. Inténtalo de nuevo en unos minutos.'
const ESTADOS_SIN_SERVIDOR = new Set([502, 503, 504])

export interface DetalleError {
  campo: string
  mensaje: string
}

export class ApiError extends Error {
  status: number
  detalles: DetalleError[]

  constructor(message: string, status: number, detalles: DetalleError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detalles = detalles
  }
}

interface SesionApi {
  obtenerToken: () => string | null
  alExpirarSesion: () => void
}

let sesion: SesionApi = { obtenerToken: () => null, alExpirarSesion: () => undefined }

export function configurarSesionApi(nueva: SesionApi) {
  sesion = nueva
}

interface Opciones {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
}

async function leerJson(respuesta: Response): Promise<{ error?: string; detalles?: DetalleError[] } | null> {
  try {
    return await respuesta.json()
  } catch {
    return null
  }
}

export async function apiFetch<T>(ruta: string, { method = 'GET', body }: Opciones = {}): Promise<T> {
  const token = sesion.obtenerToken()
  const esFormulario = body instanceof FormData
  const headers: Record<string, string> = {}
  if (body !== undefined && !esFormulario) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let respuesta: Response
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method,
      headers,
      body: body === undefined || esFormulario ? (body as FormData | undefined) : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(MENSAJE_SIN_SERVIDOR, 0)
  }

  const datos = await leerJson(respuesta)
  if (ESTADOS_SIN_SERVIDOR.has(respuesta.status)) throw new ApiError(MENSAJE_SIN_SERVIDOR, respuesta.status)
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) sesion.alExpirarSesion()
    throw new ApiError(
      datos?.error ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.',
      respuesta.status,
      datos?.detalles,
    )
  }
  return datos as T
}
