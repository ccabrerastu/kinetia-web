import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Seccion } from '@/components/ui/section'
import type { Catalogos } from '@/features/catalogos/types'
import { PacienteSelector } from '@/features/pacientes/components/PacienteSelector'
import type { useCitaForm } from '../hooks/useCitaForm'
import { HorarioFijoOpcion } from './HorarioFijoOpcion'
import { OpcionesCita } from './OpcionesCita'
import { SeleccionHorario } from './SeleccionHorario'

interface CitaFormProps {
  form: ReturnType<typeof useCitaForm>
  catalogos: Catalogos
}

export function CitaForm({ form, catalogos }: CitaFormProps) {
  const { valores, errores, paciente, opciones, fuente, opcionElegida, horarioFijo, errorServidor, enviando, enviar } = form
  const repetir = horarioFijo.activo && opcionElegida?.horarioFijo?.disponible === true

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
        {opcionElegida?.horarioFijo && (
          <HorarioFijoOpcion
            opcion={opcionElegida.horarioFijo}
            valor={horarioFijo}
            onCambiar={form.cambiarHorarioFijo}
            fecha={valores.fecha}
            hora={valores.hora}
            errorCantidad={errores.cantidad}
            disabled={enviando}
          />
        )}
      </Seccion>

      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-56" loading={enviando}>
        {enviando ? 'Agendando…' : repetir ? 'Agendar horario fijo' : 'Agendar cita'}
      </Button>
    </form>
  )
}
