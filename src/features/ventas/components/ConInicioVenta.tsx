import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Cargando } from '@/components/ui/cargando'
import { useInicioVenta } from '../hooks/useInicioVenta'
import type { InicioVenta } from '../types'

/**
 * Cuando se llega desde un segundo abono pendiente, espera a tener al paciente y al abono antes de mostrar
 * el formulario. Si se llega sin ellos (pago normal), muestra el formulario enseguida.
 */
export function ConInicioVenta({ children }: { children: (inicio: InicioVenta | null) => ReactNode }) {
  const inicio = useInicioVenta()

  if (inicio.estado === 'inactivo') return <>{children(null)}</>
  if (inicio.estado === 'cargando') return <Cargando texto="Cargando datos del pago…" />
  if (inicio.estado === 'error') {
    return (
      <div className="space-y-4">
        <Alerta>{inicio.mensaje}</Alerta>
        <Button variant="outline" asChild>
          <Link to="/pago">Volver a pagos pendientes</Link>
        </Button>
      </div>
    )
  }
  return <>{children(inicio.datos)}</>
}
