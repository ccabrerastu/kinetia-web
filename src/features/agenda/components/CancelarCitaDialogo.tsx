import { useState, type FormEvent } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialogo } from '@/components/ui/dialog'
import { FormField } from '@/components/ui/form-field'
import { SelectField } from '@/components/ui/select-field'
import type { MotivoCancelacion } from '@/features/catalogos/types'
import { cancelarCita } from '@/features/citas/citas.api'
import type { CitaDeAgenda } from '@/features/citas/types'
import { ApiError } from '@/lib/api'
import { opcionesDe } from '@/lib/opciones'
import { formatearHora } from '@/lib/texto'

interface CancelarCitaDialogoProps {
  cita: CitaDeAgenda
  motivos: MotivoCancelacion[]
  open: boolean
  onOpenChange: (abierto: boolean) => void
  /** Se llama cuando la cita ya quedó cancelada. */
  alCancelar: () => void
}

export function CancelarCitaDialogo({ cita, motivos, open, onOpenChange, alCancelar }: CancelarCitaDialogoProps) {
  return (
    <Dialogo
      open={open}
      onOpenChange={onOpenChange}
      titulo="Cancelar cita"
      descripcion={`${cita.paciente} · ${formatearHora(cita.hora)}. La cita sale de la agenda y deja el horario libre.`}
    >
      <Formulario cita={cita} motivos={motivos} alCerrar={() => onOpenChange(false)} alCancelar={alCancelar} />
    </Dialogo>
  )
}

interface FormularioProps {
  cita: CitaDeAgenda
  motivos: MotivoCancelacion[]
  alCerrar: () => void
  alCancelar: () => void
}

/** Se monta solo mientras la ventana está abierta, así cada vez que se abre empieza vacío. */
function Formulario({ cita, motivos, alCerrar, alCancelar }: FormularioProps) {
  const [motivo, setMotivo] = useState('')
  const [observacion, setObservacion] = useState('')
  const [errorMotivo, setErrorMotivo] = useState<string>()
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return
    if (!motivo) {
      setErrorMotivo('Selecciona el motivo')
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      await cancelarCita(cita.idCita, {
        idMotivoCancelacion: Number(motivo),
        observacion: observacion.trim() || undefined,
      })
      alCerrar()
      alCancelar()
    } catch (error) {
      setErrorServidor(error instanceof ApiError ? error.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <SelectField
        label="Motivo"
        opciones={opcionesDe(motivos, (m) => m.idMotivoCancelacion, (m) => m.nombre)}
        value={motivo}
        onChange={(valor) => {
          setMotivo(valor)
          setErrorMotivo(undefined)
        }}
        error={errorMotivo}
        disabled={enviando}
      />
      <FormField
        label="Observación (opcional)"
        maxLength={255}
        autoComplete="off"
        value={observacion}
        onChange={(e) => setObservacion(e.target.value)}
        disabled={enviando}
      />
      {errorServidor && <Alerta>{errorServidor}</Alerta>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={alCerrar} disabled={enviando}>
          Volver
        </Button>
        <Button type="submit" variant="destructive" loading={enviando}>
          Cancelar cita
        </Button>
      </div>
    </form>
  )
}
