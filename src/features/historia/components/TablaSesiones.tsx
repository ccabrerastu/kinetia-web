import { TablaResponsive, type Columna } from '@/components/ui/tabla-responsive'
import { cn } from '@/lib/utils'
import { ESTILO_ETIQUETA_ESTADO, etiquetaEstado, etiquetaNumeroSesion, fechaDeLaSesion, horaDeLaSesion, notasDeLaSesion } from '../formato'
import type { SesionHistorial } from '../types'

const COLUMNAS: Columna<SesionHistorial>[] = [
  { titulo: 'Fecha', principal: true, celda: (sesion) => `${fechaDeLaSesion(sesion)} · ${horaDeLaSesion(sesion)}`, className: 'whitespace-nowrap' },
  {
    titulo: 'Sesión',
    celda: (sesion) => (
      <>
        {etiquetaNumeroSesion(sesion)}
        {sesion.codigoVenta && <span className="block text-xs text-muted-foreground">{sesion.codigoVenta}</span>}
      </>
    ),
    className: 'whitespace-nowrap',
  },
  { titulo: 'Atendió', celda: (sesion) => sesion.fisioterapeuta },
  {
    titulo: 'Estado',
    celda: (sesion) => (
      <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold', ESTILO_ETIQUETA_ESTADO[sesion.estado])}>{etiquetaEstado(sesion)}</span>
    ),
  },
  {
    titulo: 'Observaciones',
    celda: (sesion) => {
      const notas = notasDeLaSesion(sesion)
      return notas.length > 0 ? notas.map((nota) => <span key={nota} className="block whitespace-pre-line">{nota}</span>) : <span className="text-muted-foreground">-</span>
    },
  },
]

/** Todas las sesiones del paciente por fecha: quién atendió, cómo quedó y lo que se anotó. */
export function TablaSesiones({ sesiones }: { sesiones: SesionHistorial[] }) {
  return (
    <TablaResponsive columnas={COLUMNAS} filas={sesiones} clave={(sesion) => sesion.idCita} descripcion="Sesiones del paciente" vacio="Todavía no tiene sesiones." />
  )
}
