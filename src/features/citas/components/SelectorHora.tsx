import { Alerta } from '@/components/ui/alert'
import { Label } from '@/components/ui/label'
import { formatearHora } from '@/lib/texto'
import { useConsulta } from '@/lib/useConsulta'
import { cn } from '@/lib/utils'
import { obtenerCupos } from '../citas.api'

interface SelectorHoraProps {
  /** Fecha elegida (AAAA-MM-DD); mientras esté vacía no se muestran horas. */
  fecha: string
  /** Hora elegida, "HH:MM". */
  value: string
  onChange: (hora: string) => void
  error?: string
  disabled?: boolean
}

const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/

/** Horas de atención de un día, con los cupos libres de cada una. Las llenas no se pueden elegir. */
export function SelectorHora({ fecha, value, onChange, error, disabled }: SelectorHoraProps) {
  const cupos = useConsulta(FECHA_VALIDA.test(fecha) ? fecha : null, () => obtenerCupos(fecha))

  return (
    <div className="space-y-2">
      <Label>Hora</Label>

      <div
        role="radiogroup"
        aria-label="Hora de la cita"
        aria-invalid={error ? true : undefined}
        tabIndex={-1}
        className="outline-none"
      >
        {cupos.estado === 'inactivo' && <p className="text-sm text-muted-foreground">Elige primero la fecha.</p>}
        {cupos.estado === 'cargando' && <p className="text-sm text-muted-foreground">Cargando horarios…</p>}
        {cupos.estado === 'error' && <Alerta>{cupos.mensaje}</Alerta>}
        {cupos.estado === 'listo' &&
          (cupos.datos.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay atención ese día. Elige otra fecha.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {cupos.datos.map((cupo) => {
                const hora = formatearHora(cupo.hora)
                const lleno = cupo.libres <= 0
                return (
                  <label key={cupo.hora} className="relative">
                    <input
                      type="radio"
                      name="hora"
                      value={hora}
                      checked={value === hora}
                      onChange={() => onChange(hora)}
                      disabled={disabled || lleno}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        'grid min-h-14 cursor-pointer place-items-center rounded-xl border border-border bg-background px-2 py-1.5 text-center transition-colors',
                        'hover:border-brand-300 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground',
                        'peer-focus-visible:ring-4 peer-focus-visible:ring-ring/30',
                        'peer-disabled:cursor-not-allowed peer-disabled:bg-muted peer-disabled:text-muted-foreground/60',
                        error && 'border-destructive/60',
                      )}
                    >
                      <span className="text-base font-bold">{hora}</span>
                      <span className="text-xs opacity-80">{lleno ? 'Lleno' : `${cupo.libres} libre${cupo.libres === 1 ? '' : 's'}`}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          ))}
      </div>

      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}
