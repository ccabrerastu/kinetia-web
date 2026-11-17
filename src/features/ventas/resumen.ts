import { formatearSoles } from '@/lib/texto'
import type { ResumenVenta } from './types'

export type EstadoVenta = 'Canje' | 'Con saldo' | 'Completada' | 'Pagada'

/** Canje, con saldo por cobrar (a la fecha de ese pago), completada (ya usó todas sus sesiones) o pagada (le quedan sesiones). */
export function estadoDeLaVenta(venta: ResumenVenta): EstadoVenta {
  if (venta.esCanje) return 'Canje'
  if (venta.saldoPendiente !== null && venta.saldoPendiente > 0) return 'Con saldo'
  return venta.sesionesPorUsar <= 0 ? 'Completada' : 'Pagada'
}

/** El aviso de cobrar el saldo: solo en el último pago de la venta, que es donde el saldo sigue vigente. */
export const alertaDeLaVenta = (venta: ResumenVenta): string | null =>
  venta.esUltimoPago && venta.saldoPendiente !== null && venta.saldoPendiente > 0 ? 'Cobrar el saldo pendiente' : null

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
