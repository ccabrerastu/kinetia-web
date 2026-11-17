import { CircleCheck, ClipboardList, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { formatearFecha, formatearSoles } from '@/lib/texto'
import { tituloAbono } from '../abonos'
import type { PagoRegistrado } from '../types'

interface VentaRegistradaProps {
  pago: PagoRegistrado
  alRegistrarOtro: () => void
}

/** Confirmación tras registrar un pago: código de venta, resumen y primera cita. */
export function VentaRegistrada({ pago: { venta, cita }, alRegistrarOtro }: VentaRegistradaProps) {
  const filas: [string, string][] = [
    ['Paciente', `${venta.paciente} (${venta.codigoPaciente})`],
    ['Paquete', venta.paquete],
    ['Monto pagado', formatearSoles(venta.montoPagado)],
    ['Medio de pago', venta.medioPago ?? 'Canje (sin pago)'],
    ...(cita ? [['Primera cita', `${formatearFecha(cita.fecha)} a las ${cita.hora} · ${cita.fisioterapeuta}`] as [string, string]] : []),
  ]

  return (
    <div className="animate-fade-up py-4 text-center sm:py-6" role="status">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
        <CircleCheck className="size-8" aria-hidden />
      </span>

      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">
        {venta.numeroAbono ? `${tituloAbono(venta.numeroAbono)} registrado` : 'Pago registrado'}
      </h2>

      <div className="mx-auto mt-6 max-w-xs rounded-2xl bg-muted p-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Código de venta</p>
        <p className="mt-1 text-4xl font-extrabold tracking-wide text-primary">{venta.codigo}</p>
      </div>

      <dl className="mx-auto mt-6 max-w-md divide-y divide-border rounded-2xl border border-border text-left">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:justify-between sm:gap-6">
            <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
            <dd className="font-semibold sm:text-right">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" onClick={alRegistrarOtro}>
          <Wallet className="size-5" aria-hidden />
          Registrar otro pago
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/pago">
            <ClipboardList className="size-5" aria-hidden />
            Ver pagos pendientes
          </Link>
        </Button>
      </div>
    </div>
  )
}
