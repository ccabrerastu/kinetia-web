import { CalendarCheck, CircleCheck, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { nombreLargoDia } from '@/lib/fechas'
import { formatearFecha, formatearHora } from '@/lib/texto'
import type { HorarioFijoCreado } from '../types'

interface HorarioFijoRegistradoProps {
  paciente: string
  hora: string
  resultado: HorarioFijoCreado
  alAgendarOtra: () => void
}

/** Confirmación del horario fijo: qué sesiones quedaron agendadas. */
export function HorarioFijoRegistrado({ paciente, hora, resultado, alAgendarOtra }: HorarioFijoRegistradoProps) {
  const { creadas } = resultado

  return (
    <div className="animate-fade-up py-4 text-center sm:py-6" role="status">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
        <CircleCheck className="size-8" aria-hidden />
      </span>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">Horario fijo agendado</h2>
      <p className="mt-1 text-muted-foreground">
        {paciente} · todos los {nombreLargoDia(creadas[0].fecha)} a las {formatearHora(hora)}
      </p>

      <div className="mx-auto mt-6 max-w-md text-left">
        <p className="mb-2 text-sm font-bold">{creadas.length === 1 ? '1 sesión agendada' : `${creadas.length} sesiones agendadas`}</p>
        <ul className="divide-y divide-border rounded-2xl border border-border">
          {creadas.map((cita) => (
            <li key={cita.idCita} className="flex justify-between gap-4 px-4 py-2.5">
              <span className="text-sm text-muted-foreground">Sesión {cita.numeroSesion}</span>
              <span className="font-semibold">{formatearFecha(cita.fecha)}</span>
            </li>
          ))}
        </ul>
      </div>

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
