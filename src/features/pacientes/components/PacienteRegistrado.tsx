import { CircleCheck, Home, UserPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import type { Paciente } from '../types'

interface PacienteRegistradoProps {
  paciente: Paciente
  alRegistrarOtro: () => void
}

/** Confirmación tras registrar: muestra el código generado y los siguientes pasos. */
export function PacienteRegistrado({ paciente, alRegistrarOtro }: PacienteRegistradoProps) {
  return (
    <div className="animate-fade-up py-4 text-center sm:py-6" role="status">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
        <CircleCheck className="size-8" aria-hidden />
      </span>

      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">Paciente registrado</h2>
      <p className="mt-1 text-muted-foreground">
        {paciente.nombres} {paciente.apellidos}
      </p>

      <div className="mx-auto mt-6 max-w-xs rounded-2xl bg-muted p-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Código del paciente</p>
        <p className="mt-1 text-4xl font-extrabold tracking-wide text-primary">{paciente.codigo}</p>
        <p className="mt-2 text-sm text-muted-foreground">DNI {paciente.dni}</p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" onClick={alRegistrarOtro}>
          <UserPlus className="size-5" aria-hidden />
          Registrar otro paciente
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
