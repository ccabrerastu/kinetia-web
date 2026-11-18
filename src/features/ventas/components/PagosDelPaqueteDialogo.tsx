import { Alerta } from '@/components/ui/alert'
import { Cargando } from '@/components/ui/cargando'
import { Dialogo } from '@/components/ui/dialog'
import { formatearFecha } from '@/lib/texto'
import { useConsulta } from '@/lib/useConsulta'
import { cn } from '@/lib/utils'
import { etiquetaDelPago, soles } from '../resumen'
import type { ResumenVenta } from '../types'
import { obtenerPagosDelPaquete } from '../ventas.api'

interface PagosDelPaqueteDialogoProps {
  /** El pago que se tocó en la tabla; null mientras no hay ninguno. */
  venta: ResumenVenta | null
  alCerrar: () => void
}

/** Todos los pagos de un paquete (el inicial y sus abonos), con lo cobrado y lo que falta. */
export function PagosDelPaqueteDialogo({ venta, alCerrar }: PagosDelPaqueteDialogoProps) {
  const pagos = useConsulta(venta?.idVenta ?? null, obtenerPagosDelPaquete)
  if (!venta) return null

  return (
    <Dialogo open onOpenChange={(abierto) => !abierto && alCerrar()} titulo="Pagos del paquete" descripcion={`${venta.paciente} · ${venta.paquete}`}>
      {pagos.estado === 'cargando' && <Cargando texto="Cargando pagos…" />}
      {pagos.estado === 'error' && <Alerta>{pagos.mensaje}</Alerta>}
      {pagos.estado === 'listo' && <ListaDePagos pagos={pagos.datos} />}
    </Dialogo>
  )
}

function ListaDePagos({ pagos }: { pagos: ResumenVenta[] }) {
  const ultimo = pagos[pagos.length - 1]
  const falta = ultimo.saldoActual ?? 0

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-border rounded-2xl border border-border">
        {pagos.map((pago) => (
          <li key={pago.idVenta} className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <p className="font-semibold">{etiquetaDelPago(pago)}</p>
              <p className="text-xs text-muted-foreground">
                {pago.codigoVenta} · {formatearFecha(pago.fechaVenta.slice(0, 10))}
              </p>
            </div>
            <p className="font-bold whitespace-nowrap">{soles(pago.montoPagado)}</p>
          </li>
        ))}
      </ul>

      <dl className="space-y-1.5 rounded-2xl bg-muted p-4 text-sm">
        <Fila etiqueta="Precio del paquete" valor={soles(ultimo.precioAplicado)} />
        <Fila etiqueta="Total cobrado" valor={soles(ultimo.cobrado)} />
        <Fila etiqueta="Falta por cobrar" valor={falta > 0 ? soles(falta) : 'Nada, pagado completo'} destacado={falta > 0} />
      </dl>
    </div>
  )
}

function Fila({ etiqueta, valor, destacado = false }: { etiqueta: string; valor: string; destacado?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd className={cn('font-semibold', destacado ? 'text-destructive' : 'text-foreground')}>{valor}</dd>
    </div>
  )
}
