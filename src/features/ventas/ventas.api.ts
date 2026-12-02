import { apiFetch } from '@/lib/api'
import type { ListaVentas, PagoPendiente, ResumenVenta, SolicitudVenta, Venta } from './types'

export function registrarVenta(solicitud: SolicitudVenta, comprobante: File | null) {
  if (!comprobante) return apiFetch<Venta>('/ventas', { method: 'POST', body: solicitud })

  const formulario = new FormData()
  formulario.append('datos', JSON.stringify(solicitud))
  formulario.append('comprobante', comprobante)
  return apiFetch<Venta>('/ventas', { method: 'POST', body: formulario })
}

export const obtenerPagosPendientes = (idPaciente?: number) =>
  apiFetch<PagoPendiente[]>(`/ventas/pendientes${idPaciente === undefined ? '' : `?idPaciente=${idPaciente}`}`)

export const listarVentas = (buscar: string, pagina: number) =>
  apiFetch<ListaVentas>(`/ventas?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}`)

export const obtenerPagosDelPaquete = (idVenta: number) => apiFetch<ResumenVenta[]>(`/ventas/${idVenta}/pagos`)

export const listarTodasLasVentas = (buscar: string) =>
  apiFetch<{ ventas: ResumenVenta[] }>(`/ventas/exportar?buscar=${encodeURIComponent(buscar)}`).then((respuesta) => respuesta.ventas)
