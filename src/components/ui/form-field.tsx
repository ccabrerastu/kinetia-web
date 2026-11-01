import type { LucideIcon } from 'lucide-react'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Input } from './input'
import { Label } from './label'

export interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  /** Mensaje de error; si existe, el campo se marca como inválido. */
  error?: string
  /** Icono a la izquierda del campo. */
  icon?: LucideIcon
  /** Contenido a la derecha del campo (por ejemplo, un botón). */
  endAdornment?: ReactNode
}

/** Campo de formulario completo: etiqueta, icono, input y mensaje de error accesibles. */
export function FormField({ label, error, icon: Icon, endAdornment, className, ...props }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-brand-400"
            aria-hidden
          />
        )}
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(Icon && 'pl-11', endAdornment && 'pr-12', className)}
          {...props}
        />
        {endAdornment && <div className="absolute top-1/2 right-1.5 -translate-y-1/2">{endAdornment}</div>}
      </div>
      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
