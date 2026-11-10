import type { HorarioAtencion } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { nombreCortoDia, nombreLargoDia, numeroDia } from '@/lib/fechas'
import { cn } from '@/lib/utils'
import { capacidadDe, citasDe, type CitasPorCelda, type DiaDeAgenda } from '../agrupar'
import { ListaCitas } from './ListaCitas'

interface AgendaSemanaProps {
  dias: DiaDeAgenda[]
  horas: string[]
  horarios: HorarioAtencion[]
  citas: CitasPorCelda
  hoy: string
  alElegirCita: (cita: CitaDeAgenda) => void
}

/** Calendario de la semana completa (lunes a sábado). Se usa en pantallas grandes. */
export function AgendaSemana({ dias, horas, horarios, citas, hoy, alElegirCita }: AgendaSemanaProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-background lg:block">
      <table className="w-full table-fixed border-collapse" aria-label="Agenda de la semana">
        <thead>
          <tr>
            <th className="w-16 border-b border-border bg-muted" />
            {dias.map(({ fecha }) => {
              const esHoy = fecha === hoy
              return (
                <th
                  key={fecha}
                  aria-current={esHoy ? 'date' : undefined}
                  className={cn('border-b border-l border-border py-3 text-center font-semibold', esHoy ? 'bg-primary text-primary-foreground' : 'bg-muted')}
                >
                  <span className="block text-xs tracking-wide uppercase opacity-80">{nombreCortoDia(fecha)}</span>
                  <span className="block text-xl font-extrabold">{numeroDia(fecha)}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {horas.map((hora) => (
            <tr key={hora}>
              <th scope="row" className="border-t border-border bg-muted px-2 py-2 align-top text-sm font-bold text-muted-foreground">
                {hora}
              </th>
              {dias.map(({ fecha, diaSemana }) => {
                const capacidad = capacidadDe(horarios, diaSemana, hora)
                return (
                  <td
                    key={fecha}
                    aria-label={`${nombreLargoDia(fecha)} ${numeroDia(fecha)}, ${hora}`}
                    className={cn('border-t border-l border-border p-1.5 align-top', capacidad === null && 'bg-muted/60')}
                  >
                    {capacidad !== null && <ListaCitas citas={citasDe(citas, fecha, hora)} capacidad={capacidad} alElegir={alElegirCita} />}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
