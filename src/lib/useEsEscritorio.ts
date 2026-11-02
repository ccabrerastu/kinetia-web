import { useSyncExternalStore } from 'react'

const PANTALLA_ESCRITORIO = '(min-width: 1024px)'

function suscribirse(avisar: () => void) {
  const consulta = window.matchMedia(PANTALLA_ESCRITORIO)
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}

/** Si la pantalla es de escritorio (laptop o más grande); se actualiza solo al girar o redimensionar. */
export const useEsEscritorio = () =>
  useSyncExternalStore(
    suscribirse,
    () => window.matchMedia(PANTALLA_ESCRITORIO).matches,
    () => false,
  )
