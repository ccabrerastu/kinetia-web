import { Pagina } from '@/components/layout/Pagina'
import { Tarjeta } from '@/components/ui/card'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import { CitaForm } from '../components/CitaForm'
import { CitaRegistrada } from '../components/CitaRegistrada'
import { HorarioFijoRegistrado } from '../components/HorarioFijoRegistrado'
import { useCitaForm } from '../hooks/useCitaForm'

export default function AgendarCitaPage() {
  const form = useCitaForm()

  return (
    <Pagina
      titulo="Agendar cita"
      descripcion="Agenda una sesión de un paquete ya pagado, o la sesión gratis de un paciente."
    >
      <Tarjeta className="p-5 sm:p-8">
        {form.resultado?.tipo === 'cita' ? (
          <CitaRegistrada cita={form.resultado.cita} alAgendarOtra={form.reiniciar} />
        ) : form.resultado ? (
          <HorarioFijoRegistrado
            paciente={form.resultado.paciente}
            hora={form.resultado.hora}
            resultado={form.resultado.datos}
            alAgendarOtra={form.reiniciar}
          />
        ) : (
          <ConCatalogos>{(catalogos) => <CitaForm form={form} catalogos={catalogos} />}</ConCatalogos>
        )}
      </Tarjeta>
    </Pagina>
  )
}
