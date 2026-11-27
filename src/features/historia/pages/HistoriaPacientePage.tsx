import { FileDown } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Cargando } from '@/components/ui/cargando'
import { Seccion } from '@/components/ui/section'
import { Tarjeta } from '@/components/ui/card'
import { formatearFecha, enteroPositivo } from '@/lib/texto'
import { useState } from 'react'
import { useConsulta } from '@/lib/useConsulta'
import { DatosPersonalesHistoria } from '../components/DatosPersonalesHistoria'
import { EvaluacionHistoria } from '../components/EvaluacionHistoria'
import { TablaPagos } from '../components/TablaPagos'
import { TablaSesiones } from '../components/TablaSesiones'
import { nombreCompleto } from '../formato'
import { obtenerHistoria } from '../historia.api'
import { useExportarPdf } from '../hooks/useExportarPdf'
import type { Evaluacion, HistoriaClinica } from '../types'

const VOLVER = { ruta: '/historia-clinica', etiqueta: 'Historia clínica' }

/** La historia clínica de un paciente: datos personales, evaluación, sesiones y pagos, con el botón para exportarla a PDF. */
export default function HistoriaPacientePage() {
  const idPaciente = enteroPositivo(useParams().idPaciente ?? null)
  const historia = useConsulta(idPaciente, obtenerHistoria)
  const { exportando, error, exportar } = useExportarPdf()
  // La evaluación recién guardada (si la hay) manda sobre la que llegó con la historia
  const [evaluacionGuardada, setEvaluacionGuardada] = useState<Evaluacion | null>(null)

  if (idPaciente === null) {
    return (
      <Pagina titulo="Historia clínica" volverA={VOLVER}>
        <Alerta>Ese paciente no existe.</Alerta>
      </Pagina>
    )
  }
  if (historia.estado !== 'listo') {
    return (
      <Pagina titulo="Historia clínica" volverA={VOLVER}>
        {historia.estado === 'error' ? <Alerta>{historia.mensaje}</Alerta> : <Cargando texto="Cargando la historia clínica…" />}
      </Pagina>
    )
  }

  const { paciente, pagos, sesiones, sesionGratis } = historia.datos
  const evaluacion = evaluacionGuardada ?? historia.datos.evaluacion
  return (
    <Pagina
      ancho="amplio"
      titulo={nombreCompleto(paciente)}
      descripcion={`${paciente.codigo} · DNI ${paciente.dni}`}
      volverA={VOLVER}
      acciones={
        <Button size="lg" className="w-full sm:w-auto" loading={exportando !== null} onClick={() => exportar({ ...historia.datos, evaluacion })}>
          <FileDown className="size-5" aria-hidden />
          Exportar PDF
        </Button>
      }
    >
      <div className="space-y-6">
        {error && <Alerta>{error}</Alerta>}
        <Tarjeta className="space-y-8 p-5 sm:p-8">
          <Seccion titulo="Datos personales" descripcion="Tal como se ingresaron al registrar al paciente.">
            <DatosPersonalesHistoria paciente={paciente} />
          </Seccion>
          <Seccion titulo="Evaluación" descripcion="La hoja de evaluación del terapista: se llena y se edita aquí.">
            <EvaluacionHistoria idPaciente={paciente.idPaciente} evaluacion={evaluacion} alGuardar={setEvaluacionGuardada} />
          </Seccion>
          <Seccion titulo="Registro de sesiones" descripcion="Todas las citas por fecha: quién atendió y las observaciones.">
            <TablaSesiones sesiones={sesiones} />
            <SesionGratis sesionGratis={sesionGratis} />
          </Seccion>
          <Seccion titulo="Historial de pagos" descripcion="Cada pago, con la fecha en que se hizo.">
            <TablaPagos pagos={pagos} />
          </Seccion>
        </Tarjeta>
      </div>
    </Pagina>
  )
}

function SesionGratis({ sesionGratis }: { sesionGratis: HistoriaClinica['sesionGratis'] }) {
  if (!sesionGratis) return null
  return (
    <Alerta tono="info">
      <p className="font-bold">Ganó una sesión gratis</p>
      <p className="font-normal">
        {sesionGratis.canjeadaEl ? `La canjeó el ${formatearFecha(sesionGratis.canjeadaEl)}.` : `Puede canjearla hasta el ${formatearFecha(sesionGratis.venceEn)}.`}
      </p>
    </Alerta>
  )
}
