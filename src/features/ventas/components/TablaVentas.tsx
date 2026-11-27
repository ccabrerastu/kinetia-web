import type { ReactNode } from 'react'
import { TablaResponsive, type Columna } from '@/components/ui/tabla-responsive'
import { mesCorto } from '@/lib/fechas'
import { formatearFecha } from '@/lib/texto'
import { cn } from '@/lib/utils'
import { alertaDeLaVenta, detalleDelEstado, ESTILO_ESTADO_VENTA, estadoDeLaVenta, soles, tipoDePrecio } from '../resumen'
import type { ResumenVenta } from '../types'

const fechaDeVenta = (venta: ResumenVenta) => venta.fechaVenta.slice(0, 10)

/** Dos líneas en la misma celda: el dato y, debajo y más tenue, lo que lo acompaña. */
const Apilado = ({ principal, detalle }: { principal: ReactNode; detalle?: ReactNode }) => (
  <>
    {principal}
    {detalle && <span className="block text-xs text-muted-foreground">{detalle}</span>}
  </>
)

// Los datos de la hoja de Excel se juntan de a dos o tres por celda para que la tabla quepa sin desplazarse.
const columnas = (verPagos: (venta: ResumenVenta) => void): Columna<ResumenVenta>[] => [
  {
    titulo: 'Venta',
    principal: true,
    celda: (venta) => <Apilado principal={<span className="block font-semibold">{venta.codigoVenta}</span>} detalle={`${formatearFecha(fechaDeVenta(venta))} · ${mesCorto(fechaDeVenta(venta))}`} />,
    tituloMovil: (venta) => (
      <>
        {venta.paciente} <span className="font-normal text-muted-foreground">· {venta.codigoVenta}</span>
      </>
    ),
  },
  { titulo: 'Fecha de venta', soloMovil: true, celda: (venta) => `${formatearFecha(fechaDeVenta(venta))} · ${mesCorto(fechaDeVenta(venta))}` },
  { titulo: 'ID paciente', soloMovil: true, celda: (venta) => venta.codigoPaciente },
  { titulo: 'Paciente', soloEscritorio: true, celda: (venta) => <Apilado principal={<span className="block font-medium">{venta.paciente}</span>} detalle={venta.codigoPaciente} /> },
  { titulo: 'Producto', celda: (venta) => <Apilado principal={venta.paquete} detalle={tipoDePrecio(venta)} /> },
  {
    titulo: 'Precio',
    numerica: true,
    celda: (venta) => (
      <Apilado
        principal={<span className="block font-semibold whitespace-nowrap">{soles(venta.precioAplicado)}</span>}
        detalle={
          <>
            <span className="block whitespace-nowrap">Lista {soles(venta.precioLista)}</span>
            {venta.descuento !== null && <span className="block whitespace-nowrap">Descuento {soles(venta.descuento)}</span>}
          </>
        }
      />
    ),
  },
  {
    titulo: 'Pago',
    numerica: true,
    celda: (venta) => <Apilado principal={<span className="block font-semibold whitespace-nowrap">{soles(venta.montoPagado)}</span>} detalle={<span className="whitespace-nowrap">Cobrado {soles(venta.cobrado)}</span>} />,
  },
  {
    titulo: 'Saldo tras el pago',
    numerica: true,
    celda: (venta) => {
      // Solo se marca en rojo la deuda vigente: el último pago de un paquete que todavía debe. En los pagos anteriores es un dato histórico
      const debe = venta.esUltimoPago && venta.saldoActual !== null && venta.saldoActual > 0
      return (
        <Apilado
          principal={<span className={cn('block font-semibold whitespace-nowrap', debe && 'text-destructive')}>{soles(venta.saldoPendiente)}</span>}
          detalle={debe && <span className="inline-block rounded-full bg-destructive-soft px-2.5 py-0.5 text-xs font-bold tracking-wide text-destructive">DEBE</span>}
        />
      )
    },
  },
  {
    titulo: 'Sesiones',
    celda: (venta) => <Apilado principal={<span className="whitespace-nowrap">{venta.sesionesUsadas} de {venta.sesionesIncluidas} usadas</span>} detalle={`${venta.sesionesPorUsar} por usar`} />,
  },
  {
    titulo: 'Estado',
    celda: (venta) => {
      const estado = estadoDeLaVenta(venta)
      const detalle = detalleDelEstado(venta)
      const alerta = alertaDeLaVenta(venta)
      const etiqueta = (
        <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', ESTILO_ESTADO_VENTA[estado])}>{estado}</span>
      )
      return (
        <>
          {/* El estado abre el detalle de los pagos del paquete (también con un solo pago: se ve cuánto falta) */}
          <button type="button" onClick={() => verPagos(venta)} aria-label={`Ver los pagos del paquete ${venta.codigoVenta}`} className="cursor-pointer rounded-full underline-offset-2 hover:underline focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none">
            {etiqueta}
          </button>
          {detalle && <span className="mt-1 block text-xs text-muted-foreground">{detalle}</span>}
          {alerta && <span className="mt-1 block text-xs font-semibold text-destructive">{alerta}</span>}
        </>
      )
    },
  },
  { titulo: 'Motivo de consulta', celda: (venta) => venta.motivosConsulta ?? '-' },
]

interface TablaVentasProps {
  ventas: ResumenVenta[]
  /** Se toca el estado de un pago: abre el detalle de los pagos de su paquete. */
  alVerPagos: (venta: ResumenVenta) => void
  /** Hay una búsqueda en curso: si no hay resultados, el mensaje lo dice. */
  buscando: boolean
}

/** Cada pago (venta o abono) con su precio, lo cobrado, el saldo y las sesiones. En el celular, una tarjeta por pago. */
export function TablaVentas({ ventas, alVerPagos, buscando }: TablaVentasProps) {
  return (
    <TablaResponsive
      columnas={columnas(alVerPagos)}
      filas={ventas}
      clave={(venta) => venta.idVenta}
      descripcion="Ventas"
      vacio={buscando ? 'No hay ventas que coincidan con la búsqueda.' : 'Todavía no hay ventas registradas.'}
    />
  )
}
