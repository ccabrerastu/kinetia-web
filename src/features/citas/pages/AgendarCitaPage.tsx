import { Pagina } from '@/components/layout/Pagina'
import { Tarjeta } from '@/components/ui/card'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import { CitaForm } from '../components/CitaForm'
import { CitaRegistrada } from '../components/CitaRegistrada'
import { useCitaForm } from '../hooks/useCitaForm'

export default function AgendarCitaPage() {
  const form = useCitaForm()

  return (
    <Pagina
      titulo="Agendar cita"
      descripcion="Agenda una sesión de un paquete ya pagado, o la sesión gratis de un paciente."
    >
      <Tarjeta className="p-5 sm:p-8">
        {form.agendada ? (
          <CitaRegistrada cita={form.agendada} alAgendarOtra={form.reiniciar} />
        ) : (
          <ConCatalogos>{(catalogos) => <CitaForm form={form} catalogos={catalogos} />}</ConCatalogos>
        )}
      </Tarjeta>
    </Pagina>
  )
}
