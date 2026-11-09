import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { MotivoCancelacion } from '@/features/catalogos/types'
import { marcarAsistencia } from '@/features/citas/citas.api'
import type { Asistencia, CitaDeAgenda } from '@/features/citas/types'
import { ApiError } from '@/lib/api'
import { formatearHora } from '@/lib/texto'
import { CancelarCitaDialogo } from './CancelarCitaDialogo'

interface AccionesCitaProps {
  cita: CitaDeAgenda
  /** Hora actual "HH:MM": solo después de la hora de la cita se puede marcar la asistencia. */
  ahora: string
  motivos: MotivoCancelacion[]
  /** Se llama tras cancelar o marcar asistencia; `aviso` trae un mensaje para mostrar (ej. sesión gratis ganada). */
  alCambiar: (aviso?: string) => void
}

/** Lo que se puede hacer con una cita programada: cancelarla antes de tiempo, o marcar si vino después de la hora. */
export function AccionesCita({ cita, ahora, motivos, alCambiar }: AccionesCitaProps) {
  const [cancelando, setCancelando] = useState(false)
  const [marcando, setMarcando] = useState<Asistencia | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (cita.estado !== 'programada') return null

  const marcar = async (estado: Asistencia) => {
    setMarcando(estado)
    setError(null)
    try {
      const { sesionGratisGanada } = await marcarAsistencia(cita.idCita, estado)
      alCambiar(sesionGratisGanada ? `${cita.paciente} ganó una sesión gratis.` : undefined)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.')
      setMarcando(null)
    }
  }

  if (cita.puedeCancelar) {
    return (
      <div className="mt-3">
        <Button size="sm" variant="outline" onClick={() => setCancelando(true)}>
          <X className="size-4" aria-hidden />
          Cancelar
        </Button>
        <CancelarCitaDialogo
          cita={cita}
          motivos={motivos}
          open={cancelando}
          onOpenChange={setCancelando}
          alCancelar={() => alCambiar()}
        />
      </div>
    )
  }

  if (formatearHora(cita.hora) > ahora) return null // falta menos de 1 hora: ya no se cancela y aún no se marca

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={marcando === 'asistio'} disabled={marcando !== null} onClick={() => marcar('asistio')}>
          <Check className="size-4" aria-hidden />
          Asistió
        </Button>
        <Button
          size="sm"
          variant="outline"
          loading={marcando === 'no_asistio'}
          disabled={marcando !== null}
          onClick={() => marcar('no_asistio')}
        >
          <X className="size-4" aria-hidden />
          No asistió
        </Button>
      </div>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}
