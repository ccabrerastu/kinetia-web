import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { formatearSoles } from '@/lib/texto'
import { ordinalAbono, tituloAbono } from '../abonos'
import { usePagosPendientes } from '../hooks/usePagosPendientes'
import type { PagoPendiente } from '../types'

interface AvisoAbonoProps {
  idPaciente: number
  /** Abono que se está registrando ahora, si lo hay. */
  abono: PagoPendiente | null
  onActivar: (pendiente: PagoPendiente) => void
  onCancelar: () => void
}

const detalleSaldo = (pendiente: PagoPendiente) =>
  pendiente.saldo === null ? '' : ` · Saldo ${formatearSoles(pendiente.saldo)}`

/** Avisa si el paciente debe un abono (2.º o 3.º) y permite registrarlo en este mismo formulario. */
export function AvisoAbono({ idPaciente, abono, onActivar, onCancelar }: AvisoAbonoProps) {
  const pendientes = usePagosPendientes(idPaciente)

  if (abono) {
    return (
      <Alerta tono="info">
        <p className="font-bold">
          {tituloAbono(abono.numeroAbono)} de la venta {abono.codigoVenta}
        </p>
        <p className="font-normal">
          {abono.paquetePagado}
          {detalleSaldo(abono)}
        </p>
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onCancelar}>
          Registrar otra venta en su lugar
        </Button>
      </Alerta>
    )
  }

  if (pendientes.estado !== 'listo') return null
  return pendientes.datos.map((pendiente) => (
    <Alerta key={pendiente.idVenta} tono="info">
      <p className="font-bold">Este paciente debe su {ordinalAbono(pendiente.numeroAbono)} abono</p>
      <p className="font-normal">
        {pendiente.codigoVenta} · {pendiente.paquetePagado}
        {detalleSaldo(pendiente)}
      </p>
      <Button type="button" size="sm" className="mt-3" onClick={() => onActivar(pendiente)}>
        Registrar {ordinalAbono(pendiente.numeroAbono)} abono
      </Button>
    </Alerta>
  ))
}
