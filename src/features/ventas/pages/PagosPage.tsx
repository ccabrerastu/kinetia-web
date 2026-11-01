import { CircleCheck, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Cargando } from '@/components/ui/cargando'
import { EstadoVacio } from '@/components/ui/empty-state'
import { PagoPendienteItem } from '../components/PagoPendienteItem'
import { usePagosPendientes } from '../hooks/usePagosPendientes'

/** Lista de pacientes que deben su segundo abono, con acceso al formulario de nuevo pago. */
export default function PagosPage() {
  const pendientes = usePagosPendientes()

  return (
    <Pagina
      titulo="Pagos"
      descripcion="Pacientes que aún deben el segundo abono de su paquete."
      acciones={
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/pago/nuevo">
            <Plus className="size-5" aria-hidden />
            Nuevo pago
          </Link>
        </Button>
      }
    >
      {pendientes.estado === 'error' && <Alerta>{pendientes.mensaje}</Alerta>}
      {pendientes.estado === 'cargando' && <Cargando texto="Cargando pagos pendientes…" />}
      {pendientes.estado === 'listo' &&
        (pendientes.datos.length === 0 ? (
          <EstadoVacio icono={CircleCheck} titulo="No hay pagos pendientes" texto="Todos los pacientes están al día con sus abonos." />
        ) : (
          <>
            <p className="mb-3 text-sm font-semibold text-muted-foreground">
              {pendientes.datos.length} {pendientes.datos.length === 1 ? 'paciente' : 'pacientes'} con saldo pendiente
            </p>
            <ul className="space-y-3">
              {pendientes.datos.map((pendiente) => (
                <PagoPendienteItem key={pendiente.idVenta} pendiente={pendiente} />
              ))}
            </ul>
          </>
        ))}
    </Pagina>
  )
}
