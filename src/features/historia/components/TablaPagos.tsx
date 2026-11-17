import { TablaResponsive, type Columna } from '@/components/ui/tabla-responsive'
import { formatearSoles } from '@/lib/texto'
import { fechaDelPago, motivoDeConsulta, origenDelPrecio } from '../formato'
import type { PagoHistorial } from '../types'

const COLUMNAS: Columna<PagoHistorial>[] = [
  { titulo: 'Fecha de pago', principal: true, celda: fechaDelPago, className: 'whitespace-nowrap' },
  { titulo: 'Venta', celda: (pago) => pago.codigoVenta },
  {
    titulo: 'Paquete',
    celda: (pago) => (
      <>
        {pago.paquete}
        {motivoDeConsulta(pago) && <span className="block text-xs text-muted-foreground">Motivo: {motivoDeConsulta(pago)}</span>}
      </>
    ),
  },
  { titulo: 'Precio', celda: origenDelPrecio },
  { titulo: 'Monto', celda: (pago) => <strong>{formatearSoles(pago.montoPagado)}</strong>, className: 'whitespace-nowrap' },
  { titulo: 'Medio de pago', celda: (pago) => pago.medioPago },
  { titulo: 'Registró', celda: (pago) => pago.registradoPor },
]

/** Cada pago del paciente: cuándo pagó, qué paquete, cuánto y cómo. */
export function TablaPagos({ pagos }: { pagos: PagoHistorial[] }) {
  return (
    <TablaResponsive columnas={COLUMNAS} filas={pagos} clave={(pago) => pago.idVenta} descripcion="Pagos del paciente" vacio="Todavía no tiene pagos." />
  )
}
