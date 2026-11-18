import { apiFetch } from '@/lib/api'
import type { ListaVentas, PagoPendiente, ResumenVenta, SolicitudVenta, Venta } from './types'

/** Sin comprobante viaja como JSON; con comprobante, como formulario con el archivo adjunto. */
export function registrarVenta(solicitud: SolicitudVenta, comprobante: File | null) {
  if (!comprobante) return apiFetch<Venta>('/ventas', { method: 'POST', body: solicitud })

  const formulario = new FormData()
  formulario.append('datos', JSON.stringify(solicitud))
  formulario.append('comprobante', comprobante)
  return apiFetch<Venta>('/ventas', { method: 'POST', body: formulario })
}

/** Abonos pendientes de todos los pacientes, o solo de uno si se indica. */
export const obtenerPagosPendientes = (idPaciente?: number) =>
  apiFetch<PagoPendiente[]>(`/ventas/pendientes${idPaciente === undefined ? '' : `?idPaciente=${idPaciente}`}`)

/** Una página de ventas (12 por página); `buscar` filtra por nombre, apellido o DNI del paciente. */
export const listarVentas = (buscar: string, pagina: number) =>
  apiFetch<ListaVentas>(`/ventas?buscar=${encodeURIComponent(buscar)}&pagina=${pagina}`)

/** Los pagos de un paquete (la venta y sus abonos), con cualquiera de ellos como punto de partida. */
export const obtenerPagosDelPaquete = (idVenta: number) => apiFetch<ResumenVenta[]>(`/ventas/${idVenta}/pagos`)

/** Todos los pagos que coinciden con la búsqueda, sin paginar (para exportarlos a Excel). */
export const listarTodasLasVentas = (buscar: string) =>
  apiFetch<{ ventas: ResumenVenta[] }>(`/ventas/exportar?buscar=${encodeURIComponent(buscar)}`).then((respuesta) => respuesta.ventas)
