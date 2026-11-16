import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Seccion } from '@/components/ui/section'
import { PacienteSelector } from '@/features/pacientes/components/PacienteSelector'
import type { Catalogos } from '@/features/catalogos/types'
import type { useVentaForm } from '../hooks/useVentaForm'
import { tituloAbono } from '../abonos'
import { AvisoAbono } from './AvisoAbono'
import { SeccionCita } from './SeccionCita'
import { SeccionMotivo } from './SeccionMotivo'
import { SeccionPago } from './SeccionPago'

interface VentaFormProps {
  form: ReturnType<typeof useVentaForm>
  catalogos: Catalogos
}

export function VentaForm({ form, catalogos }: VentaFormProps) {
  const { errores, paciente, abono, errorServidor, enviando, enviar } = form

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
        {paciente && (
          <AvisoAbono
            idPaciente={paciente.idPaciente}
            abono={abono}
            onActivar={form.activarAbono}
            onCancelar={form.cancelarAbono}
          />
        )}
      </Seccion>

      <Seccion titulo={abono ? tituloAbono(abono.numeroAbono) : 'Paquete y pago'}>
        <SeccionPago form={form} catalogos={catalogos} />
      </Seccion>

      {!abono && (
        <>
          <Seccion titulo="Motivo de consulta" descripcion="Puedes marcar más de uno.">
            <SeccionMotivo form={form} catalogos={catalogos} />
          </Seccion>
          <Seccion titulo="Primera cita" descripcion="Se agenda junto con el pago.">
            <SeccionCita form={form} catalogos={catalogos} />
          </Seccion>
        </>
      )}

      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-56" loading={enviando}>
        {enviando ? 'Registrando…' : abono ? `Registrar ${tituloAbono(abono.numeroAbono).toLowerCase()}` : 'Registrar pago'}
      </Button>
    </form>
  )
}
