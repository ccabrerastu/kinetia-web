import { apiFetch } from '@/lib/api'
import type { PagoPendiente, SolicitudVenta, Venta } from './types'

/** Sin comprobante viaja como JSON; con comprobante, como formulario con el archivo adjunto. */
export function registrarVenta(solicitud: SolicitudVenta, comprobante: File | null) {
  if (!comprobante) return apiFetch<Venta>('/ventas', { method: 'POST', body: solicitud })

  const formulario = new FormData()
  formulario.append('datos', JSON.stringify(solicitud))
  formulario.append('comprobante', comprobante)
  return apiFetch<Venta>('/ventas', { method: 'POST', body: formulario })
}

/** Segundos abonos pendientes de todos los pacientes, o solo de uno si se indica. */
export const obtenerPagosPendientes = (idPaciente?: number) =>
  apiFetch<PagoPendiente[]>(`/ventas/pendientes${idPaciente === undefined ? '' : `?idPaciente=${idPaciente}`}`)
