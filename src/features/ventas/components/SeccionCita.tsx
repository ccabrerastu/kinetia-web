import { SeleccionHorario } from '@/features/citas/components/SeleccionHorario'
import type { Catalogos } from '@/features/catalogos/types'
import type { useVentaForm } from '../hooks/useVentaForm'

interface SeccionCitaProps {
  form: ReturnType<typeof useVentaForm>
  catalogos: Catalogos
}

/** Primera cita del paquete: quién atiende, qué día y a qué hora. */
export function SeccionCita({ form, catalogos }: SeccionCitaProps) {
  return (
    <SeleccionHorario
      catalogos={catalogos}
      valores={form.valores}
      errores={form.errores}
      onCambiar={form.cambiar}
      disabled={form.enviando}
    />
  )
}
