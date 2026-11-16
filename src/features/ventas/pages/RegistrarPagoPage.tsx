import { Pagina } from '@/components/layout/Pagina'
import { Tarjeta } from '@/components/ui/card'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import type { Catalogos } from '@/features/catalogos/types'
import { ConInicioVenta } from '../components/ConInicioVenta'
import { VentaForm } from '../components/VentaForm'
import { VentaRegistrada } from '../components/VentaRegistrada'
import { useVentaForm } from '../hooks/useVentaForm'
import type { InicioVenta } from '../types'

export default function RegistrarPagoPage() {
  return (
    <Pagina
      titulo="Registrar pago"
      descripcion="Cobro de un paquete o sesión, junto con su primera cita. También los abonos pendientes de un paquete."
      volverA={{ ruta: '/pago', etiqueta: 'Pagos' }}
    >
      <Tarjeta className="p-5 sm:p-8">
        <ConCatalogos>
          {(catalogos) => (
            <ConInicioVenta>{(inicio) => <Contenido catalogos={catalogos} inicio={inicio} />}</ConInicioVenta>
          )}
        </ConCatalogos>
      </Tarjeta>
    </Pagina>
  )
}

/** Se separa para crear el formulario recién cuando los catálogos y el paciente de inicio ya cargaron. */
function Contenido({ catalogos, inicio }: { catalogos: Catalogos; inicio: InicioVenta | null }) {
  const form = useVentaForm(catalogos, inicio)

  return form.registrado ? (
    <VentaRegistrada pago={form.registrado} alRegistrarOtro={form.reiniciar} />
  ) : (
    <VentaForm form={form} catalogos={catalogos} />
  )
}
