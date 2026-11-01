import { Pagina } from '@/components/layout/Pagina'
import { Tarjeta } from '@/components/ui/card'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import type { Catalogos } from '@/features/catalogos/types'
import { VentaForm } from '../components/VentaForm'
import { VentaRegistrada } from '../components/VentaRegistrada'
import { useVentaForm } from '../hooks/useVentaForm'

export default function RegistrarPagoPage() {
  return (
    <Pagina
      titulo="Registrar pago"
      descripcion="Cobro de un paquete o sesión, junto con su primera cita. También el segundo abono de un paquete."
    >
      <Tarjeta className="p-5 sm:p-8">
        <ConCatalogos>{(catalogos) => <Contenido catalogos={catalogos} />}</ConCatalogos>
      </Tarjeta>
    </Pagina>
  )
}

/** Se separa para crear el formulario recién cuando los catálogos ya cargaron. */
function Contenido({ catalogos }: { catalogos: Catalogos }) {
  const form = useVentaForm(catalogos)

  return form.registrado ? (
    <VentaRegistrada pago={form.registrado} alRegistrarOtro={form.reiniciar} />
  ) : (
    <VentaForm form={form} catalogos={catalogos} />
  )
}
