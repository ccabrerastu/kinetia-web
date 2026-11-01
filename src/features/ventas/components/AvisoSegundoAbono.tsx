import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { formatearSoles } from '@/lib/texto'
import { usePagosPendientes } from '../hooks/usePagosPendientes'
import type { PagoPendiente } from '../types'

interface AvisoSegundoAbonoProps {
  idPaciente: number
  /** Segundo abono que se está registrando ahora, si lo hay. */
  abono: PagoPendiente | null
  onActivar: (pendiente: PagoPendiente) => void
  onCancelar: () => void
}

const detalleSaldo = (pendiente: PagoPendiente) =>
  pendiente.saldo === null ? '' : ` · Saldo ${formatearSoles(pendiente.saldo)}`

/** Avisa si el paciente debe un segundo abono y permite registrarlo en este mismo formulario. */
export function AvisoSegundoAbono({ idPaciente, abono, onActivar, onCancelar }: AvisoSegundoAbonoProps) {
  const pendientes = usePagosPendientes(idPaciente)

  if (abono) {
    return (
      <Alerta tono="info">
        <p className="font-bold">Segundo abono de la venta {abono.codigoVenta}</p>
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
      <p className="font-bold">Este paciente debe su segundo abono</p>
      <p className="font-normal">
        {pendiente.codigoVenta} · {pendiente.paquetePagado}
        {detalleSaldo(pendiente)}
      </p>
      <Button type="button" size="sm" className="mt-3" onClick={() => onActivar(pendiente)}>
        Registrar segundo abono
      </Button>
    </Alerta>
  ))
}
