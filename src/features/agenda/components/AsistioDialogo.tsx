import { useState, type FormEvent } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialogo } from '@/components/ui/dialog'
import { TextareaField } from '@/components/ui/textarea-field'
import { marcarAsistencia } from '@/features/citas/citas.api'
import type { CitaDeAgenda } from '@/features/citas/types'
import { ApiError } from '@/lib/api'
import { formatearHora } from '@/lib/texto'

const MAX_OBSERVACION = 500

interface AsistioDialogoProps {
  cita: CitaDeAgenda
  open: boolean
  onOpenChange: (abierto: boolean) => void
  /** Se llama cuando la asistencia ya quedó marcada; trae un aviso si el paciente ganó su sesión gratis. */
  alMarcar: (aviso?: string) => void
}

export function AsistioDialogo({ cita, open, onOpenChange, alMarcar }: AsistioDialogoProps) {
  return (
    <Dialogo
      open={open}
      onOpenChange={onOpenChange}
      titulo="Marcar asistencia"
      descripcion={`${cita.paciente} · ${formatearHora(cita.hora)}. Si quieres, deja una observación de la sesión.`}
    >
      <Formulario cita={cita} alCerrar={() => onOpenChange(false)} alMarcar={alMarcar} />
    </Dialogo>
  )
}

interface FormularioProps {
  cita: CitaDeAgenda
  alCerrar: () => void
  alMarcar: (aviso?: string) => void
}

/** Se monta solo mientras la ventana está abierta, así cada vez que se abre empieza vacío. */
function Formulario({ cita, alCerrar, alMarcar }: FormularioProps) {
  const [observacion, setObservacion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    setEnviando(true)
    setError(null)
    try {
      const { sesionGratisGanada } = await marcarAsistencia(cita.idCita, 'asistio', observacion.trim() || undefined)
      alCerrar()
      alMarcar(sesionGratisGanada ? `${cita.paciente} ganó una sesión gratis.` : undefined)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <TextareaField
        label="Observaciones de la sesión (opcional)"
        placeholder="Ej. Mejoró la movilidad; seguir con ejercicios de fortalecimiento"
        maxLength={MAX_OBSERVACION}
        value={observacion}
        onChange={setObservacion}
        disabled={enviando}
      />
      {error && <Alerta>{error}</Alerta>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={alCerrar} disabled={enviando}>
          Volver
        </Button>
        <Button type="submit" loading={enviando}>
          Confirmar asistencia
        </Button>
      </div>
    </form>
  )
}
