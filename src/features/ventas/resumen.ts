import { formatearSoles } from '@/lib/texto'
import type { ResumenVenta } from './types'

export type EstadoVenta = 'Canje' | 'Con saldo' | 'Completada' | 'Pagada'

/**
 * Canje, con saldo (todavía falta cobrar algo del paquete), completada (ya usó todas sus sesiones) o pagada (le quedan sesiones).
 * Depende de todo el paquete, no solo de ese pago: si ya se pagó completo, todos sus pagos salen como pagados.
 */
export function estadoDeLaVenta(venta: ResumenVenta): EstadoVenta {
  if (venta.esCanje) return 'Canje'
  if (venta.saldoActual !== null && venta.saldoActual > 0) return 'Con saldo'
  return venta.sesionesPorUsar <= 0 ? 'Completada' : 'Pagada'
}

/** El aviso de cobrar el saldo: solo en el último pago de la venta, que es donde el saldo sigue vigente. */
export const alertaDeLaVenta = (venta: ResumenVenta): string | null =>
  venta.esUltimoPago && venta.saldoActual !== null && venta.saldoActual > 0 ? 'Cobrar el saldo pendiente' : null

/** "2.º", "3.er": cómo se nombra el abono número n. */
const ordinal = (n: number) => (n === 3 ? '3.er' : `${n}.º`)

/** "Pago inicial", "2.º abono"... según la posición del pago en el paquete. */
export const etiquetaDelPago = (venta: ResumenVenta) => (venta.numeroPago === 1 ? 'Pago inicial' : `${ordinal(venta.numeroPago)} abono`)

/** Con qué pago se completó el paquete (solo si tuvo abonos y ya se pagó entero); null si no hay nada que aclarar. */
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

/** Un monto en soles, o "-" si no aplica. */
export const soles = (monto: number | null) => (monto === null ? '-' : formatearSoles(monto))

/** "Precio regular" o "Descuento por convenio (Bodylife Gym)". */
export const tipoDePrecio = (venta: ResumenVenta) => (venta.convenio ? `${venta.origenPrecio} (${venta.convenio})` : venta.origenPrecio)
