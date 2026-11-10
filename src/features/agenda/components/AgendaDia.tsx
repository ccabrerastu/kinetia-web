import type { HorarioAtencion } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { capacidadDe, citasDe, type CitasPorCelda, type DiaDeAgenda } from '../agrupar'
import { ListaCitas } from './ListaCitas'

interface AgendaDiaProps {
  dia: DiaDeAgenda
  horas: string[]
  horarios: HorarioAtencion[]
  citas: CitasPorCelda
  alElegirCita: (cita: CitaDeAgenda) => void
}

/** Las horas de un solo día con sus citas. Se usa en el celular y la tableta. */
export function AgendaDia({ dia, horas, horarios, citas, alElegirCita }: AgendaDiaProps) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background lg:hidden">
      {horas.map((hora) => {
        const capacidad = capacidadDe(horarios, dia.diaSemana, hora)
        if (capacidad === null) return null
        const delHorario = citasDe(citas, dia.fecha, hora)

        return (
          <li key={hora} className="flex gap-3 px-3 py-3 sm:px-4">
            <span className="w-12 shrink-0 pt-1 text-sm font-bold text-muted-foreground">{hora}</span>
            <div className="min-w-0 flex-1">
              {delHorario.length > 0 ? (
                <ListaCitas citas={delHorario} capacidad={capacidad} alElegir={alElegirCita} />
              ) : (
                <p className="pt-1 text-sm text-muted-foreground/70">Libre</p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
