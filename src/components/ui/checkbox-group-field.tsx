import { Check } from 'lucide-react'
import { useId } from 'react'
import { cn } from '@/lib/utils'
import { Label } from './label'

interface OpcionCheckbox {
  value: string
  label: string
}

interface CheckboxGroupFieldProps {
  legend: string
  name: string
  opciones: OpcionCheckbox[]
  /** Valores marcados. */
  valores: string[]
  onAlternar: (valor: string) => void
  error?: string
  disabled?: boolean
}

/** Elección de varias opciones como botones grandes que se marcan y desmarcan con un toque. */
export function CheckboxGroupField({ legend, name, opciones, valores, onAlternar, error, disabled }: CheckboxGroupFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const legendId = `${id}-legend`

  return (
    <div className="space-y-2">
      <Label id={legendId}>{legend}</Label>
      <div
        role="group"
        aria-labelledby={legendId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        tabIndex={-1}
        className="flex flex-wrap gap-2 outline-none"
      >
        {opciones.map((opcion) => (
          <label key={opcion.value} className="relative cursor-pointer">
            <input
              type="checkbox"
              name={name}
              value={opcion.value}
              checked={valores.includes(opcion.value)}
              onChange={() => onAlternar(opcion.value)}
              disabled={disabled}
              className="peer sr-only"
            />
            <span
              className={cn(
                'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-semibold text-brand-700 transition-colors',
                'hover:border-brand-300 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground',
                'peer-focus-visible:ring-4 peer-focus-visible:ring-ring/30 peer-disabled:opacity-60',
                error && 'border-destructive/60',
              )}
            >
              {valores.includes(opcion.value) && <Check className="size-4" aria-hidden />}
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
