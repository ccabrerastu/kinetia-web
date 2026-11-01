import { RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Cargando } from '@/components/ui/cargando'
import type { Catalogos } from '../types'
import { useCatalogos } from '../useCatalogos'

/** Muestra su contenido cuando los catálogos ya cargaron; mientras tanto, carga o error con "Reintentar". */
export function ConCatalogos({ children }: { children: (catalogos: Catalogos) => ReactNode }) {
  const catalogos = useCatalogos()

  if (catalogos.estado === 'cargando') return <Cargando texto="Cargando opciones…" />
  if (catalogos.estado === 'error') {
    return (
      <div className="space-y-4">
        <Alerta>{catalogos.mensaje}</Alerta>
        <Button variant="outline" onClick={catalogos.reintentar}>
          <RefreshCw className="size-4" aria-hidden />
          Reintentar
        </Button>
      </div>
    )
  }
  return <>{children(catalogos.catalogos)}</>
}
