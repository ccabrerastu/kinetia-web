import { FileText, Paperclip, X } from 'lucide-react'
import { useId, useRef, type ChangeEvent } from 'react'
import { Button } from './button'
import { Label } from './label'

interface FileFieldProps {
  label: string
  /** Tipos permitidos, como en `accept` (ej. "image/*,application/pdf"). */
  accept: string
  archivo: File | null
  onChange: (archivo: File | null) => void
  error?: string
  ayuda?: string
  disabled?: boolean
}

/** Selector de archivo: en el celular abre la galería o la cámara. Muestra el archivo elegido y permite quitarlo. */
export function FileField({ label, accept, archivo, onChange, error, ayuda, disabled }: FileFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const input = useRef<HTMLInputElement>(null)

  const elegir = (evento: ChangeEvent<HTMLInputElement>) => onChange(evento.target.files?.[0] ?? null)

  const quitar = () => {
    if (input.current) input.current.value = '' // permite volver a elegir el mismo archivo
    onChange(null)
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        onChange={elegir}
        disabled={disabled}
        aria-describedby={error ? errorId : undefined}
        className="sr-only"
      />

      {/* El contenedor visible es el que se marca como inválido, para poder llevar la vista hasta él */}
      <div aria-invalid={error ? true : undefined} tabIndex={-1} className="outline-none">
          {archivo ? (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-brand-50 p-3">
            <FileText className="size-5 shrink-0 text-brand-500" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{archivo.name}</span>
            <Button type="button" variant="ghost" size="icon" onClick={quitar} disabled={disabled} aria-label="Quitar archivo">
              <X className="size-4" aria-hidden />
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full border-dashed"
            onClick={() => input.current?.click()}
            disabled={disabled}
          >
            <Paperclip className="size-5" aria-hidden />
            Adjuntar archivo
          </Button>
        )}
      </div>

      {ayuda && !error && <p className="text-sm text-muted-foreground">{ayuda}</p>}
      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
