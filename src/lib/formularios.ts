import { flushSync } from 'react-dom'
import type { ZodError } from 'zod'
import { ApiError } from './api'

/** Primer mensaje de error de cada campo de un formulario validado con zod. */
export function erroresDeZod<C extends string>(error: ZodError): Partial<Record<C, string>> {
  const porCampo: Partial<Record<string, string>> = {}
  for (const { path, message } of error.issues) porCampo[String(path[0])] ??= message
  return porCampo as Partial<Record<C, string>>
}

interface ErroresDelServidor<C extends string> {
  /** Errores que el servidor asocia a un campo del formulario. */
  porCampo: Partial<Record<C, string>>
  /** Mensaje para mostrar en una alerta si no corresponde a ningún campo. */
  general: string | null
}

/**
 * Reparte un error del servidor entre los campos del formulario.
 * @param camposServidor Cómo se llama cada campo en el servidor -> cómo se llama en el formulario.
 * @param campoConflicto Campo que se marca cuando el servidor responde 409 (dato repetido).
 */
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
    const destino = camposServidor[campo.replace(/\.\d+$/, '')] // "idPatologias.0" -> "idPatologias"
    if (destino) porCampo[destino] ??= mensaje
  }
  if (campoConflicto && error.status === 409) porCampo[campoConflicto] = error.message

  return Object.keys(porCampo).length > 0 ? { porCampo, general: null } : { porCampo, general: error.message }
}

/** Lleva la vista al primer campo con error (o a la alerta): en el celular el formulario es largo. */
function mostrarPrimerProblema() {
  const elemento = document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')
  if (!elemento) return
  elemento.scrollIntoView({ behavior: 'smooth', block: 'center' })
  elemento.focus({ preventScroll: true })
}

/** Sube al principio de la pantalla (para mostrar la confirmación tras enviar un formulario largo). */
export const volverAlInicio = () => window.scrollTo({ top: 0, behavior: 'smooth' })

/** Aplica los cambios de estado que muestran errores y enseguida lleva la vista hasta ellos. */
export function mostrarErrores(aplicar: () => void) {
  flushSync(aplicar)
  mostrarPrimerProblema()
}
