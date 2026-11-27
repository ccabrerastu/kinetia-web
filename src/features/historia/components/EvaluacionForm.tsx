import { useState, type FormEvent } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextareaField } from '@/components/ui/textarea-field'
import { ApiError } from '@/lib/api'
import { CAMPOS_EVALUACION, EVALUACION_VACIA, MAX_CARACTERES_EVALUACION, type ClaveEvaluacion } from '../evaluacion'
import { guardarEvaluacion } from '../historia.api'
import type { Evaluacion } from '../types'
import { RejillaEvaluacion } from './RejillaEvaluacion'

interface EvaluacionFormProps {
  idPaciente: number
  evaluacion: Evaluacion | null
  alCancelar: () => void
  alGuardar: (evaluacion: Evaluacion) => void
}

export function EvaluacionForm({ idPaciente, evaluacion, alCancelar, alGuardar }: EvaluacionFormProps) {
  const [valores, setValores] = useState<Record<ClaveEvaluacion, string>>(() => ({
    ...EVALUACION_VACIA,
    ...Object.fromEntries(CAMPOS_EVALUACION.map(({ clave }) => [clave, evaluacion?.[clave] ?? ''])),
  }))
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault()
    if (guardando) return
    setGuardando(true)
    setError(null)
    try {
      alGuardar(await guardarEvaluacion(idPaciente, valores))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo guardar la evaluación. Inténtalo de nuevo.')
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <p className="text-sm text-muted-foreground">
      </p>
      <RejillaEvaluacion
        renderCampo={(campo) => (
          <TextareaField
            label={campo.etiqueta}
            value={valores[campo.clave]}
            onChange={(valor) => setValores((actuales) => ({ ...actuales, [campo.clave]: valor }))}
            maxLength={MAX_CARACTERES_EVALUACION}
            placeholder={campo.ayuda}
            disabled={guardando}
          />
        )}
      />
      {error && <Alerta>{error}</Alerta>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" className="w-full sm:w-auto" onClick={alCancelar} disabled={guardando}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-48" loading={guardando}>
          {guardando ? 'Guardando…' : 'Guardar evaluación'}
        </Button>
      </div>
    </form>
  )
}
