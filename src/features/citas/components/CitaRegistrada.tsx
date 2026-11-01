import { CalendarCheck, CircleCheck, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { formatearFecha, formatearHora } from '@/lib/texto'
import type { CitaAgendada } from '../types'

interface CitaRegistradaProps {
  cita: CitaAgendada
  alAgendarOtra: () => void
}

/** Confirmación tras agendar: a quién, qué sesión es, cuándo y con quién. */
export function CitaRegistrada({ cita, alAgendarOtra }: CitaRegistradaProps) {
  const filas: [string, string][] = [
    ['Paciente', cita.paciente],
    ['Sesión', cita.esSesionGratis ? 'Sesión gratis' : `${cita.numeroSesion} de ${cita.sesionesTotal}`],
    ['Fecha', formatearFecha(cita.fecha)],
    ['Hora', formatearHora(cita.hora)],
    ['Atiende', cita.fisioterapeuta],
  ]

  return (
    <div className="animate-fade-up py-4 text-center sm:py-6" role="status">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
        <CircleCheck className="size-8" aria-hidden />
      </span>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">Cita agendada</h2>

      <dl className="mx-auto mt-6 max-w-md divide-y divide-border rounded-2xl border border-border text-left">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:justify-between sm:gap-6">
            <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
            <dd className="font-semibold sm:text-right">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" onClick={alAgendarOtra}>
          <CalendarCheck className="size-5" aria-hidden />
          Agendar otra cita
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/">
            <Home className="size-5" aria-hidden />
            Volver al inicio
          </Link>
        </Button>
      </div>
    </div>
  )
}
