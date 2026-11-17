import { CalendarClock, Check, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Catalogos } from '@/features/catalogos/types'
import { marcarAsistencia } from '@/features/citas/citas.api'
import type { Asistencia, CitaDeAgenda } from '@/features/citas/types'
import { ApiError } from '@/lib/api'
import { formatearHora, horaActual, hoyISO } from '@/lib/texto'
import { AsistioDialogo } from './AsistioDialogo'
import { CancelarCitaDialogo } from './CancelarCitaDialogo'
import { ReprogramarCitaDialogo } from './ReprogramarCitaDialogo'

interface AccionesCitaProps {
  cita: CitaDeAgenda
  catalogos: Catalogos
  /** Se llama tras cambiar la cita; `aviso` trae un mensaje para mostrar (ej. sesión gratis ganada). */
  alCambiar: (aviso?: string) => void
}

/** "AAAA-MM-DD HH:MM" se compara como texto: solo después de la hora de la cita se puede marcar la asistencia. */
const yaEsHora = ({ fecha, hora }: CitaDeAgenda) => `${fecha} ${formatearHora(hora)}` <= `${hoyISO()} ${horaActual()}`

type Ventana = 'cancelar' | 'reprogramar' | 'asistio'

/**
 * Lo que se puede hacer con una cita programada: reprogramarla o cancelarla (hasta 1 hora antes),
 * o marcar si el paciente vino (después de la hora).
 */
export function AccionesCita({ cita, catalogos, alCambiar }: AccionesCitaProps) {
  const [ventana, setVentana] = useState<Ventana | null>(null)
  const [marcando, setMarcando] = useState<Asistencia | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (cita.estado !== 'programada') return null

  const cerrarVentana = (abierta: boolean) => {
    if (!abierta) setVentana(null)
  }

  /** "No asistió" se marca con un toque; "Asistió" abre una ventana para la observación de la sesión. */
  const marcarNoAsistio = async () => {
    setMarcando('no_asistio')
    setError(null)
    try {
      await marcarAsistencia(cita.idCita, 'no_asistio')
      alCambiar()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.')
      setMarcando(null)
    }
  }

  if (cita.puedeCancelar) {
    return (
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setVentana('reprogramar')}>
          <CalendarClock className="size-4" aria-hidden />
          Reprogramar
        </Button>
        <Button size="sm" variant="outline" onClick={() => setVentana('cancelar')}>
          <X className="size-4" aria-hidden />
          Cancelar
        </Button>
        <ReprogramarCitaDialogo
          cita={cita}
          catalogos={catalogos}
          open={ventana === 'reprogramar'}
          onOpenChange={cerrarVentana}
          alReprogramar={() => alCambiar()}
        />
        <CancelarCitaDialogo
          cita={cita}
          motivos={catalogos.motivosCancelacion}
          open={ventana === 'cancelar'}
          onOpenChange={cerrarVentana}
          alCancelar={() => alCambiar()}
        />
      </div>
    )
  }

  if (!yaEsHora(cita)) return null // falta menos de 1 hora: ya no se cambia y aún no se marca

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={marcando !== null} onClick={() => setVentana('asistio')}>
          <Check className="size-4" aria-hidden />
          Asistió
        </Button>
        <Button size="sm" variant="outline" loading={marcando === 'no_asistio'} disabled={marcando !== null} onClick={marcarNoAsistio}>
          <X className="size-4" aria-hidden />
          No asistió
        </Button>
      </div>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <AsistioDialogo cita={cita} open={ventana === 'asistio'} onOpenChange={cerrarVentana} alMarcar={alCambiar} />
    </div>
  )
}
