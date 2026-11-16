import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { cn } from '@/lib/utils'
import { Label } from './label'

export interface OpcionSelect {
  value: string
  label: string
}

interface SelectFieldProps {
  label: string
  name?: string
  opciones: OpcionSelect[]
  /** Texto mostrado mientras no hay nada elegido. */
  placeholder?: string
  value: string
  onChange: (valor: string) => void
  error?: string
  disabled?: boolean
}

/**
 * Lista desplegable propia: se abre justo bajo el campo, nunca se sale de la pantalla
 * (se acomoda arriba o abajo según el espacio) y hace scroll si hay muchas opciones.
 */
export function SelectField({
  label,
  name,
  opciones,
  placeholder = 'Selecciona una opción',
  value,
  onChange,
  error,
  disabled,
}: SelectFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      {/* value siempre es texto ("" = sin elegir, muestra el placeholder): así el combo nunca pasa de no controlado a controlado. */}
      <Select.Root name={name} value={value} onValueChange={onChange} disabled={disabled}>
        <Select.Trigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'flex h-12 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 text-left text-base text-foreground transition-colors',
            'hover:border-brand-300 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none',
            'data-[state=open]:border-ring data-[state=open]:ring-4 data-[state=open]:ring-ring/20',
            'data-[placeholder]:text-muted-foreground/70',
            'aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/20',
            'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70',
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            <Select.Value placeholder={placeholder} />
          </span>
          <Select.Icon>
            <ChevronDown className="size-[1.125rem] text-brand-400" aria-hidden />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={6}
            collisionPadding={12}
            className={cn(
              'z-50 w-(--radix-select-trigger-width) max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-border bg-background shadow-xl shadow-brand-900/15',
              'max-h-[min(20rem,var(--radix-select-content-available-height))] data-[state=open]:animate-fade-in',
            )}
          >
            <Select.Viewport className="p-1.5">
              {opciones.map((opcion) => (
                <Select.Item
                  key={opcion.value}
                  value={opcion.value}
                  className={cn(
                    'relative flex min-h-11 cursor-pointer items-center rounded-lg py-2 pr-10 pl-3 text-base text-foreground outline-none select-none',
                    'data-[highlighted]:bg-brand-50 data-[state=checked]:font-semibold',
                  )}
                >
                  <Select.ItemText>{opcion.label}</Select.ItemText>
                  <Select.ItemIndicator className="absolute right-3 text-primary">
                    <Check className="size-4" aria-hidden />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>

      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
