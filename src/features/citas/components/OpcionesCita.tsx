import { Gift, Lock, Package } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alerta } from '@/components/ui/alert'
import { Cargando } from '@/components/ui/cargando'
import { Label } from '@/components/ui/label'
import type { EstadoConsulta } from '@/lib/useConsulta'
import { cn } from '@/lib/utils'
import type { OpcionCita } from '../opciones-cita'

interface OpcionesCitaProps {
  opciones: EstadoConsulta<OpcionCita[]>
  /** Clave de la opción elegida. */
  value: string | null
  onChange: (clave: string) => void
  error?: string
  disabled?: boolean
}

/** Qué sesión usará el paciente: uno de sus paquetes con sesiones, o su sesión gratis. */
export function OpcionesCita({ opciones, value, onChange, error, disabled }: OpcionesCitaProps) {
  if (opciones.estado === 'inactivo') return <p className="text-sm text-muted-foreground">Elige primero al paciente.</p>
  if (opciones.estado === 'cargando') return <Cargando texto="Buscando sus sesiones…" />
  if (opciones.estado === 'error') return <Alerta>{opciones.mensaje}</Alerta>

  if (opciones.datos.length === 0) {
    return (
      <Alerta tono={error ? 'error' : 'info'}>
        <p className="font-bold">Este paciente no tiene sesiones disponibles</p>
        <p className="font-normal">
          {error ?? 'Primero registra su pago.'}{' '}
          <Link to="/pago/nuevo" className="font-semibold underline underline-offset-2">
            Registrar pago
          </Link>
        </p>
      </Alerta>
    )
  }

  return (
    <div className="space-y-2">
      <Label id="opciones-cita">¿Qué sesión usa?</Label>
      <div
        role="radiogroup"
        aria-labelledby="opciones-cita"
        aria-invalid={error ? true : undefined}
        tabIndex={-1}
        className="space-y-2 outline-none"
      >
        {opciones.datos.map((opcion) =>
          opcion.bloqueada ? (
            <TarjetaBloqueada key={opcion.clave} opcion={opcion} />
          ) : (
            <label key={opcion.clave} className="relative block">
              <input
                type="radio"
                name="fuente"
                value={opcion.clave}
                checked={value === opcion.clave}
                onChange={() => onChange(opcion.clave)}
                disabled={disabled}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background p-3.5 transition-colors sm:p-4',
                  'hover:border-brand-300 peer-checked:border-primary peer-checked:bg-brand-50 peer-checked:ring-2 peer-checked:ring-primary',
                  'peer-focus-visible:ring-4 peer-focus-visible:ring-ring/30 peer-disabled:opacity-60',
                  error && 'border-destructive/60',
                )}
              >
                <Icono opcion={opcion} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{opcion.titulo}</span>
                  <span className="block text-sm text-muted-foreground">{opcion.detalle}</span>
                  {opcion.restriccion && (
                    <span className="mt-1 block text-sm font-semibold text-brand-700">{opcion.restriccion}</span>
                  )}
                </span>
              </span>
            </label>
          ),
        )}
      </div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}

function Icono({ opcion }: { opcion: OpcionCita }) {
  const Componente = opcion.clave.startsWith('gratis') ? Gift : Package
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
      <Componente className="size-5" aria-hidden />
    </span>
  )
}

/** Paquete que no admite más citas por ahora (falta el segundo abono): se muestra pero no se puede elegir. */
function TarjetaBloqueada({ opcion }: { opcion: OpcionCita }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-border bg-muted p-3.5 sm:p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-200 text-brand-700">
        <Lock className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-muted-foreground">{opcion.titulo}</p>
        <p className="text-sm text-muted-foreground">{opcion.detalle}</p>
        {opcion.motivoBloqueo && (
          <p className="mt-1.5 text-sm font-semibold text-brand-800">
            {opcion.motivoBloqueo}{' '}
            <Link to="/pago" className="underline underline-offset-2">
              Ir a Pagos
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
