import { Search, UserCheck, X } from 'lucide-react'
import { useId, useState } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useConsulta } from '@/lib/useConsulta'
import { cn } from '@/lib/utils'
import { buscarPacientes } from '../pacientes.api'
import type { Paciente } from '../types'

const MIN_LETRAS = 2
const ESPERA_MS = 300

interface PacienteSelectorProps {
  paciente: Paciente | null
  onElegir: (paciente: Paciente) => void
  onQuitar: () => void
  error?: string
  disabled?: boolean
}

/** Busca un paciente por nombre, apellido o DNI y lo deja elegido. Se reutiliza en pagos y citas. */
export function PacienteSelector({ paciente, onElegir, onQuitar, error, disabled }: PacienteSelectorProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [texto, setTexto] = useState('')
  const busqueda = texto.trim()
  const resultados = useConsulta(busqueda.length >= MIN_LETRAS ? busqueda : null, buscarPacientes, ESPERA_MS)

  const elegir = (encontrado: Paciente) => {
    setTexto('') // al pulsar "Cambiar" se empieza una búsqueda nueva, no con el texto anterior
    onElegir(encontrado)
  }

  if (paciente) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 p-3 sm:p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          <UserCheck className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">
            {paciente.nombres} {paciente.apellidos}
          </p>
          <p className="text-sm text-muted-foreground">
            {paciente.codigo} · DNI {paciente.dni}
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onQuitar} disabled={disabled}>
          <X className="size-4" aria-hidden />
          Cambiar
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Buscar paciente</Label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-brand-400" aria-hidden />
        <Input
          id={id}
          type="search"
          autoComplete="off"
          placeholder="Nombre, apellido o DNI"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          disabled={disabled}
          className="pl-11"
        />
      </div>

      {resultados.estado === 'cargando' && <p className="text-sm text-muted-foreground">Buscando…</p>}
      {resultados.estado === 'error' && <Alerta>{resultados.mensaje}</Alerta>}
      {resultados.estado === 'listo' &&
        (resultados.datos.length === 0 ? (
          <p className="text-sm text-muted-foreground">No se encontró ningún paciente con “{busqueda}”.</p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
            {resultados.datos.map((encontrado) => (
              <li key={encontrado.idPaciente}>
                <button
                  type="button"
                  onClick={() => elegir(encontrado)}
                  className={cn(
                    'flex min-h-14 w-full flex-col items-start justify-center px-4 py-2 text-left transition-colors',
                    'hover:bg-brand-50 focus-visible:bg-brand-50 focus-visible:outline-none',
                  )}
                >
                  <span className="font-semibold">
                    {encontrado.nombres} {encontrado.apellidos}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {encontrado.codigo} · DNI {encontrado.dni}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}

      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
