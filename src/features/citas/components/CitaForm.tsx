import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Seccion } from '@/components/ui/section'
import type { Catalogos } from '@/features/catalogos/types'
import { PacienteSelector } from '@/features/pacientes/components/PacienteSelector'
import type { useCitaForm } from '../hooks/useCitaForm'
import { OpcionesCita } from './OpcionesCita'
import { SeleccionHorario } from './SeleccionHorario'

interface CitaFormProps {
  form: ReturnType<typeof useCitaForm>
  catalogos: Catalogos
}

export function CitaForm({ form, catalogos }: CitaFormProps) {
  const { valores, errores, paciente, opciones, fuente, opcionElegida, errorServidor, enviando, enviar } = form

  return (
    <form onSubmit={enviar} noValidate className="space-y-6">
      <Seccion titulo="Paciente">
        <PacienteSelector
          paciente={paciente}
          onElegir={form.elegirPaciente}
          onQuitar={form.quitarPaciente}
          error={errores.idPaciente}
          disabled={enviando}
        />
      </Seccion>

      {paciente && (
        <Seccion titulo="Sesión" descripcion="Cada cita descuenta una sesión del paquete elegido.">
          <OpcionesCita
            opciones={opciones}
            value={fuente}
            onChange={form.elegirFuente}
            error={errores.fuente}
            disabled={enviando}
          />
        </Seccion>
      )}

      <Seccion titulo="Horario">
        <SeleccionHorario
          catalogos={catalogos}
          valores={valores}
          errores={errores}
          onCambiar={form.cambiar}
          fechaMinima={opcionElegida?.fechaMinima ?? undefined}
          disabled={enviando}
        />
      </Seccion>

      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-56" loading={enviando}>
        {enviando ? 'Agendando…' : 'Agendar cita'}
      </Button>
    </form>
  )
}
