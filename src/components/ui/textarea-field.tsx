import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { Label } from './label'

interface TextareaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'value' | 'onChange'> {
  label: string
  value: string
  onChange: (valor: string) => void
  /** Mensaje de error; si existe, el campo se marca como inválido. */
  error?: string
}

/** Campo de texto de varias líneas con su etiqueta, el contador de caracteres (si hay `maxLength`) y el error. */
export function TextareaField({ label, value, onChange, error, maxLength, className, ...props }: TextareaFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'min-h-28 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground transition-colors',
          'placeholder:text-muted-foreground/70 hover:border-brand-300',
          'focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none',
          'aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/20',
          'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70',
          className,
        )}
        {...props}
      />
      <div className="flex justify-between gap-3 text-sm">
        {error ? (
          <p id={errorId} className="font-medium text-destructive">
            {error}
          </p>
        ) : (
          <span />
        )}
        {maxLength && (
          <span className="text-muted-foreground" aria-hidden>
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  )
}
