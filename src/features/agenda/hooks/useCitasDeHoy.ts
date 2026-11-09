import { useState } from 'react'
import { obtenerAgenda } from '@/features/citas/citas.api'
import { hoyISO } from '@/lib/texto'
import { useConsulta } from '@/lib/useConsulta'

/** La fecha de hoy y las citas de ese día; `recargar` las vuelve a pedir (tras cancelar o marcar asistencia). */
export function useCitasDeHoy() {
  const [hoy] = useState(hoyISO)
  const [version, setVersion] = useState(0)
  const citas = useConsulta({ fecha: hoy, version }, ({ fecha }) => obtenerAgenda(fecha, fecha))
  return { hoy, citas, recargar: () => setVersion((actual) => actual + 1) }
}
