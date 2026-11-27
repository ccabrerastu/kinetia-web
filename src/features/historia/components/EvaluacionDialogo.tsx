import { Alerta } from '@/components/ui/alert'
import { Cargando } from '@/components/ui/cargando'
import { Dialogo } from '@/components/ui/dialog'
import { useConsulta } from '@/lib/useConsulta'
import { obtenerEvaluacion } from '../historia.api'
import type { Evaluacion } from '../types'
import { EvaluacionForm } from './EvaluacionForm'

interface PacienteEnEvaluacion {
  idPaciente: number
  nombre: string
}

interface EvaluacionDialogoProps {
  paciente: PacienteEnEvaluacion | null
  alCerrar: () => void
  alGuardar: (idPaciente: number, evaluacion: Evaluacion) => void
}

export function EvaluacionDialogo({ paciente, alCerrar, alGuardar }: EvaluacionDialogoProps) {
  if (!paciente) return null

  return (
    <Dialogo
      open
      onOpenChange={(abierto) => !abierto && alCerrar()}
      titulo="Evaluación"
      descripcion={`${paciente.nombre}: llena o edita la hoja de evaluación.`}
      ancho="amplio"
    >
      <ContenidoEvaluacion paciente={paciente} alCerrar={alCerrar} alGuardar={alGuardar} />
    </Dialogo>
  )
}

function ContenidoEvaluacion({ paciente, alCerrar, alGuardar }: EvaluacionDialogoProps & { paciente: PacienteEnEvaluacion }) {
  const evaluacion = useConsulta(paciente.idPaciente, obtenerEvaluacion)

  if (evaluacion.estado === 'error') return <Alerta>{evaluacion.mensaje}</Alerta>
  if (evaluacion.estado !== 'listo') return <Cargando texto="Cargando la evaluación…" />

  return (
    <EvaluacionForm
      idPaciente={paciente.idPaciente}
      evaluacion={evaluacion.datos}
      alCancelar={alCerrar}
      alGuardar={(guardada) => {
        alGuardar(paciente.idPaciente, guardada)
        alCerrar()
      }}
    />
  )
}
