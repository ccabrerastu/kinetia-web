import { formatearSoles } from '@/lib/texto'
import type { ResumenVenta } from './types'

export type EstadoVenta = 'Canje' | 'Con saldo' | 'Completada' | 'Pagada'

export function estadoDeLaVenta(venta: ResumenVenta): EstadoVenta {
  if (venta.esCanje) return 'Canje'
  if (venta.saldoActual !== null && venta.saldoActual > 0) return 'Con saldo'
  return venta.sesionesPorUsar <= 0 ? 'Completada' : 'Pagada'
}

export const alertaDeLaVenta = (venta: ResumenVenta): string | null =>
  venta.esUltimoPago && venta.saldoActual !== null && venta.saldoActual > 0 ? 'Cobrar el saldo pendiente' : null

const ordinal = (n: number) => (n === 3 ? '3.er' : `${n}.º`)

export const etiquetaDelPago = (venta: ResumenVenta) => (venta.numeroPago === 1 ? 'Pago inicial' : `${ordinal(venta.numeroPago)} abono`)

export function detalleDelEstado(venta: ResumenVenta): string | null {
  const pagadoEntero = !venta.esCanje && venta.saldoActual === 0 && venta.pagosDelPaquete > 1
  if (!pagadoEntero) return null
  return venta.esUltimoPago ? 'Pago completado' : `Completada con el ${ordinal(venta.pagosDelPaquete)} abono · ${venta.codigoUltimoPago}`
}

export const ESTILO_ESTADO_VENTA: Record<EstadoVenta, string> = {
  'Con saldo': 'bg-amber-50 text-amber-800',
  Pagada: 'bg-emerald-50 text-emerald-800',
  Completada: 'bg-muted text-muted-foreground',
  Canje: 'bg-brand-50 text-brand-800',
}

export const soles = (monto: number | null) => (monto === null ? '-' : formatearSoles(monto))

export const tipoDePrecio = (venta: ResumenVenta) => (venta.convenio ? `${venta.origenPrecio} (${venta.convenio})` : venta.origenPrecio)
