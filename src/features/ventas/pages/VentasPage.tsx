import { FileSpreadsheet } from 'lucide-react'
import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CampoBusqueda } from '@/components/ui/campo-busqueda'
import { Cargando } from '@/components/ui/cargando'
import { Paginacion } from '@/components/ui/paginacion'
import { useState } from 'react'
import { useListaPaginada } from '@/lib/useListaPaginada'
import { PagosDelPaqueteDialogo } from '../components/PagosDelPaqueteDialogo'
import { TablaVentas } from '../components/TablaVentas'
import { useExportarVentas } from '../hooks/useExportarVentas'
import type { ResumenVenta } from '../types'
import { listarVentas } from '../ventas.api'

/** Todos los pagos (12 por página) con lo cobrado, el saldo y las sesiones; se busca por paciente o DNI. */
export default function VentasPage() {
  const { buscar, lista, cambiarBusqueda, irAPagina } = useListaPaginada(listarVentas)
  const { exportando, error, exportar } = useExportarVentas()
  const [pagoElegido, setPagoElegido] = useState<ResumenVenta | null>(null)

  return (
    <Pagina
      ancho="amplio"
      titulo="Ventas"
      descripcion="Cada venta y cada abono, con lo cobrado, el saldo pendiente y las sesiones."
      acciones={
        <Button size="lg" className="w-full sm:w-auto" loading={exportando} onClick={() => exportar(buscar.trim())}>
          <FileSpreadsheet className="size-5" aria-hidden />
          Exportar Excel
        </Button>
      }
    >
      <div className="space-y-5">
        <CampoBusqueda value={buscar} onChange={cambiarBusqueda} />
        {error && <Alerta>{error}</Alerta>}

        {lista.estado === 'error' && <Alerta>{lista.mensaje}</Alerta>}
        {lista.estado === 'cargando' && <Cargando texto="Cargando ventas…" />}
        {lista.estado === 'listo' && (
          <div className="space-y-4">
            <TablaVentas ventas={lista.datos.ventas} alVerPagos={setPagoElegido} buscando={buscar.trim() !== ''} />
            <Paginacion pagina={lista.datos.pagina} totalPaginas={lista.datos.totalPaginas} total={lista.datos.total} porPagina={lista.datos.porPagina} onCambiar={irAPagina} />
          </div>
        )}
      </div>
      <PagosDelPaqueteDialogo venta={pagoElegido} alCerrar={() => setPagoElegido(null)} />
    </Pagina>
  )
}
