import type { ReactNode } from 'react'
import { TablaResponsive, type Columna } from '@/components/ui/tabla-responsive'
import { formatearFecha, formatearSoles } from '@/lib/texto'
import { cn } from '@/lib/utils'
import { ESTILO_ESTADO_PACIENTE } from '../estado'
import type { ResumenPaciente } from '../types'

const dia = (fechaHora: string | null) => (fechaHora ? formatearFecha(fechaHora.slice(0, 10)) : '-')

/** Dos líneas en la misma celda: el dato y, debajo y más tenue, lo que lo acompaña. */
const Apilado = ({ principal, detalle }: { principal: ReactNode; detalle?: ReactNode }) => (
  <>
    {principal}
    {detalle && <span className="block text-xs text-muted-foreground">{detalle}</span>}
  </>
)

const meses = (n: number) => `${n} ${n === 1 ? 'mes' : 'meses'} con pagos`

// Varios datos van juntos en una celda para que la tabla quepa sin desplazarse.
const COLUMNAS: Columna<ResumenPaciente>[] = [
  {
    titulo: 'Paciente',
    principal: true,
    celda: (p) => <Apilado principal={<span className="block font-semibold">{p.paciente}</span>} detalle={`${p.codigoPaciente} · DNI ${p.dni}`} />,
    tituloMovil: (p) => (
      <>
        {p.paciente} <span className="font-normal text-muted-foreground">· {p.codigoPaciente}</span>
      </>
    ),
  },
  { titulo: 'DNI', soloMovil: true, celda: (p) => p.dni },
  {
    titulo: 'Cómo llegó',
    celda: (p) => <Apilado principal={p.canalCaptacion} detalle={p.convenios && `Convenio: ${p.convenios}`} />,
  },
  { titulo: 'Motivo de consulta', celda: (p) => p.motivosConsulta ?? '-' },
  {
    titulo: 'Primer producto',
    celda: (p) => <Apilado principal={p.primerProducto ?? '-'} detalle={p.primerPago && `Primer pago ${dia(p.primerPago)}`} />,
  },
  {
    titulo: 'Pagos',
    numerica: true,
    celda: (p) => (
      <Apilado
        principal={<span className="block font-semibold whitespace-nowrap">{formatearSoles(p.totalPagado)}</span>}
        detalle={
          p.numeroPagos > 0 && (
            <>
              <span className="block whitespace-nowrap">{p.numeroPagos === 1 ? '1 pago' : `${p.numeroPagos} pagos`} · {meses(p.mesesConPagos)}</span>
              <span className="block whitespace-nowrap">Último pago {dia(p.ultimoPago)}</span>
            </>
          )
        }
      />
    ),
  },
  { titulo: '¿Compró paquete?', celda: (p) => (p.comproPaquete ? 'Sí' : 'No') },
  {
    titulo: 'Estado',
    celda: (p) => (
      <Apilado
        principal={<span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', ESTILO_ESTADO_PACIENTE[p.estado])}>{p.estado}</span>}
        detalle={p.ultimaSesion && <span className="mt-1 block">Última sesión {formatearFecha(p.ultimaSesion)}</span>}
      />
    ),
  },
]

interface TablaPacientesProps {
  pacientes: ResumenPaciente[]
  /** Hay una búsqueda o un filtro en curso: si no hay resultados, el mensaje lo dice. */
  filtrando: boolean
}

/** Cada paciente con cómo llegó, qué compró, cuánto pagó y su estado. En el celular, una tarjeta por paciente. */
export function TablaPacientes({ pacientes, filtrando }: TablaPacientesProps) {
  return (
    <TablaResponsive
      columnas={COLUMNAS}
      filas={pacientes}
      clave={(p) => p.idPaciente}
      descripcion="Pacientes"
      vacio={filtrando ? 'No hay pacientes que coincidan con la búsqueda.' : 'Todavía no hay pacientes registrados.'}
    />
  )
}
