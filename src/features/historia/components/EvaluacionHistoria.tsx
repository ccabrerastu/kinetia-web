import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { formatearFechaHora } from '@/lib/texto'
import type { Evaluacion } from '../types'
import { EvaluacionForm } from './EvaluacionForm'
import { RejillaEvaluacion } from './RejillaEvaluacion'

interface EvaluacionHistoriaProps {
  idPaciente: number
  /** La evaluación guardada; null si todavía no se ha llenado. */
  evaluacion: Evaluacion | null
  /** Se llama con la evaluación ya guardada, para que la pantalla (y el PDF) usen lo nuevo. */
  alGuardar: (evaluacion: Evaluacion) => void
}

/** La evaluación del paciente: se ve tal cual la hoja y se llena o edita ahí mismo. */
export function EvaluacionHistoria({ idPaciente, evaluacion, alGuardar }: EvaluacionHistoriaProps) {
  const [editando, setEditando] = useState(false)

  if (editando) {
    return (
      <EvaluacionForm
        idPaciente={idPaciente}
        evaluacion={evaluacion}
        alCancelar={() => setEditando(false)}
        alGuardar={(guardada) => {
          alGuardar(guardada)
          setEditando(false)
        }}
      />
    )
  }

  return (
    <div className="space-y-5">
      {evaluacion?.completa ? null : <Alerta tono="info">No se ha completado la evaluación</Alerta>}
      {evaluacion && <RejillaEvaluacion renderCampo={(campo) => <CampoDeLectura etiqueta={campo.etiqueta} texto={evaluacion[campo.clave]} />} />}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={() => setEditando(true)}>
          <Pencil className="size-4" aria-hidden />
          {evaluacion ? 'Editar evaluación' : 'Completar evaluación'}
        </Button>
        {evaluacion && (
          <p className="text-sm text-muted-foreground">
            Última edición: {evaluacion.actualizadoPor} · {formatearFechaHora(evaluacion.actualizadoEn)}
          </p>
        )}
      </div>
    </div>
  )
}

function CampoDeLectura({ etiqueta, texto }: { etiqueta: string; texto: string | null }) {
  return (
    <div className="h-full rounded-xl border border-border bg-muted/40 p-3.5">
      <p className="text-sm font-bold text-brand-700">{etiqueta}</p>
      {texto ? <p className="mt-1 whitespace-pre-line">{texto}</p> : <p className="mt-1 text-sm text-muted-foreground">Sin llenar</p>}
    </div>
  )
}
