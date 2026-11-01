import { useId } from 'react'
import { cn } from '@/lib/utils'
import { Label } from './label'

interface OpcionSegmentada {
  value: string
  label: string
}

interface SegmentedFieldProps {
  legend: string
  name: string
  opciones: OpcionSegmentada[]
  value: string
  onChange: (valor: string) => void
  error?: string
  disabled?: boolean
}

/** Elección de una opción entre pocas, como botones grandes (ideal para tocar con el dedo). */
export function SegmentedField({ legend, name, opciones, value, onChange, error, disabled }: SegmentedFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const legendId = `${id}-legend`

  return (
    <div className="space-y-2">
      <Label id={legendId}>{legend}</Label>
      <div
        role="radiogroup"
        aria-labelledby={legendId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        tabIndex={-1}
        className="grid h-12 auto-cols-fr grid-flow-col gap-1.5 rounded-xl bg-brand-100 p-1 outline-none"
      >
        {opciones.map((opcion) => (
          <label key={opcion.value} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={opcion.value}
              checked={value === opcion.value}
              onChange={() => onChange(opcion.value)}
              disabled={disabled}
              className="peer sr-only"
            />
            <span
              className={cn(
                'grid h-full place-items-center rounded-lg px-2 text-sm font-semibold text-brand-600 transition-all',
                'peer-checked:bg-primary peer-checked:text-primary-foreground peer-checked:shadow-sm',
                'peer-focus-visible:ring-4 peer-focus-visible:ring-ring/30 peer-disabled:opacity-60',
                error && 'ring-2 ring-destructive/60',
              )}
            >
              {opcion.label}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
