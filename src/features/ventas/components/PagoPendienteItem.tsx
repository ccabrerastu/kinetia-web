import { Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { formatearFecha, formatearSoles } from '@/lib/texto'
import { ordinalAbono } from '../abonos'
import type { PagoPendiente } from '../types'

/** Fila de la lista de pagos pendientes: quién debe, cuánto, y el botón para cobrar el abono que falta. */
export function PagoPendienteItem({ pendiente }: { pendiente: PagoPendiente }) {
  const { idPaciente, idVenta, paciente, codigoPaciente, telefono, paquetePagado, fechaVenta, saldo, numeroAbono } = pendiente

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5">
      <div className="min-w-0 space-y-1">
        <p className="font-bold">
          {paciente} <span className="font-normal text-muted-foreground">· {codigoPaciente}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          <strong className="font-bold text-foreground">{paquetePagado}</strong> · {formatearFecha(fechaVenta.slice(0, 10))}
        </p>
        <a
          href={`tel:${telefono}`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-sm font-semibold text-brand-600 hover:text-brand-800 focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
        >
          <Phone className="size-4" aria-hidden />
          {telefono}
        </a>
      </div>

      <div className="flex flex-col gap-3 sm:items-end">
        <div className="sm:text-right">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Saldo</p>
          <p className="text-2xl font-extrabold text-primary">{saldo === null ? 'Por definir' : formatearSoles(saldo)}</p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link to={`/pago/nuevo?paciente=${idPaciente}&abono=${idVenta}`}>Registrar {ordinalAbono(numeroAbono)} abono</Link>
        </Button>
      </div>
    </li>
  )
}
