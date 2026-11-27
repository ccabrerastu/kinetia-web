import { Eye, FileDown, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Paginacion } from '@/components/ui/paginacion'
import { TablaResponsive, type Columna } from '@/components/ui/tabla-responsive'
import { nombreCompleto } from '../formato'
import { useExportarPdf } from '../hooks/useExportarPdf'
import { EvaluacionDialogo } from './EvaluacionDialogo'
import type { ListaHistoria, PacienteConEvaluacion } from '../types'

interface ListaPacientesProps {
  lista: ListaHistoria
  onCambiarPagina: (pagina: number) => void
  /** Hay una búsqueda en curso: si no hay resultados, el mensaje lo dice. */
  buscando: boolean
}

/** Los pacientes de la página: nombre, DNI y las acciones (ver la historia, exportarla a PDF). */
export function ListaPacientes({ lista, onCambiarPagina, buscando }: ListaPacientesProps) {
  const { exportando, error, exportar } = useExportarPdf()
  const [pacienteEnEvaluacion, setPacienteEnEvaluacion] = useState<PacienteConEvaluacion | null>(null)
  // Lo que se acaba de guardar desde aquí: el badge cambia sin volver a pedir la lista
  const [completas, setCompletas] = useState<Record<number, boolean>>({})
  const evaluacionCompleta = (paciente: PacienteConEvaluacion) => completas[paciente.idPaciente] ?? Boolean(paciente.evaluacionCompleta)

  const columnas: Columna<PacienteConEvaluacion>[] = [
    {
      titulo: 'Nombre',
      principal: true,
      celda: (paciente) => (
        <>
          {nombreCompleto(paciente)} <span className="font-normal text-muted-foreground">· {paciente.codigo}</span>
          {!evaluacionCompleta(paciente) && (
            <span className="mt-1 block w-fit rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">No se ha completado la evaluación</span>
          )}
        </>
      ),
    },
    { titulo: 'DNI', celda: (paciente) => paciente.dni },
    {
      titulo: 'Acciones',
      acciones: true,
      className: 'w-52',
      celda: (paciente) => (
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline">
            <Link to={`/historia-clinica/${paciente.idPaciente}`} title="Ver historia clínica" aria-label={`Ver la historia clínica de ${nombreCompleto(paciente)}`}>
              <Eye className="size-4" aria-hidden />
              <span className="md:sr-only">Ver</span>
            </Link>
          </Button>
          <Button
            size="sm"
            variant="outline"
            title={evaluacionCompleta(paciente) ? 'Editar evaluación' : 'Completar evaluación'}
            aria-label={`${evaluacionCompleta(paciente) ? 'Editar' : 'Completar'} la evaluación de ${nombreCompleto(paciente)}`}
            onClick={() => setPacienteEnEvaluacion(paciente)}
          >
            <Pencil className="size-4" aria-hidden />
            <span className="md:sr-only">Evaluación</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            title="Exportar a PDF"
            aria-label={`Exportar a PDF la historia clínica de ${nombreCompleto(paciente)}`}
            loading={exportando === paciente.idPaciente}
            disabled={exportando !== null}
            onClick={() => exportar(paciente.idPaciente)}
          >
            <FileDown className="size-4" aria-hidden />
            <span className="md:sr-only">PDF</span>
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      {error && <Alerta>{error}</Alerta>}
      <TablaResponsive
        columnas={columnas}
        filas={lista.pacientes}
        clave={(paciente) => paciente.idPaciente}
        descripcion="Pacientes"
        vacio={buscando ? 'No hay pacientes que coincidan con la búsqueda.' : 'Todavía no hay pacientes registrados.'}
      />
      <EvaluacionDialogo
        paciente={pacienteEnEvaluacion && { idPaciente: pacienteEnEvaluacion.idPaciente, nombre: nombreCompleto(pacienteEnEvaluacion) }}
        alCerrar={() => setPacienteEnEvaluacion(null)}
        alGuardar={(idPaciente, evaluacion) => setCompletas((actuales) => ({ ...actuales, [idPaciente]: Boolean(evaluacion.completa) }))}
      />
      <Paginacion pagina={lista.pagina} totalPaginas={lista.totalPaginas} total={lista.total} porPagina={lista.porPagina} onCambiar={onCambiarPagina} />
    </div>
  )
}
