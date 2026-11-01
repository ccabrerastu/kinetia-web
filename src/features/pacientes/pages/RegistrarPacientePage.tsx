import { Pagina } from '@/components/layout/Pagina'
import { Tarjeta } from '@/components/ui/card'
import { PacienteForm } from '../components/PacienteForm'
import { PacienteRegistrado } from '../components/PacienteRegistrado'
import { usePacienteForm } from '../hooks/usePacienteForm'

export default function RegistrarPacientePage() {
  const formulario = usePacienteForm()

  return (
    <Pagina
      titulo="Registrar paciente nuevo"
      descripcion="Completa los datos de la persona. El código del paciente se genera automáticamente."
    >
      <Tarjeta className="p-5 sm:p-8">
        {formulario.registrado ? (
          <PacienteRegistrado paciente={formulario.registrado} alRegistrarOtro={formulario.reiniciar} />
        ) : (
          <PacienteForm {...formulario} />
        )}
      </Tarjeta>
    </Pagina>
  )
}
