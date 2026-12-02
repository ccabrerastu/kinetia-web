import { flushSync } from 'react-dom'
import type { ZodError } from 'zod'
import { ApiError } from './api'

export function erroresDeZod<C extends string>(error: ZodError): Partial<Record<C, string>> {
  const porCampo: Partial<Record<string, string>> = {}
  for (const { path, message } of error.issues) porCampo[String(path[0])] ??= message
  return porCampo as Partial<Record<C, string>>
}

interface ErroresDelServidor<C extends string> {
  porCampo: Partial<Record<C, string>>
  general: string | null
}

export function erroresDelServidor<C extends string>(
  error: unknown,
  camposServidor: Record<string, C>,
  campoConflicto?: C,
): ErroresDelServidor<C> {
  if (!(error instanceof ApiError)) {
    return { porCampo: {}, general: 'Ocurrió un error inesperado. Inténtalo de nuevo.' }
  }

  const porCampo: Partial<Record<C, string>> = {}
  for (const { campo, mensaje } of error.detalles) {
    const destino = camposServidor[campo.replace(/\.\d+$/, '')]
    if (destino) porCampo[destino] ??= mensaje
  }
  if (campoConflicto && error.status === 409) porCampo[campoConflicto] = error.message

  return Object.keys(porCampo).length > 0 ? { porCampo, general: null } : { porCampo, general: error.message }
}

function mostrarPrimerProblema() {
  const elemento = document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')
  if (!elemento) return
  elemento.scrollIntoView({ behavior: 'smooth', block: 'center' })
  elemento.focus({ preventScroll: true })
}

export const volverAlInicio = () => window.scrollTo({ top: 0, behavior: 'smooth' })

export function mostrarErrores(aplicar: () => void) {
  flushSync(aplicar)
  mostrarPrimerProblema()
}
