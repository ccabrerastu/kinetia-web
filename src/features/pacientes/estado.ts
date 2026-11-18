import type { EstadoPaciente } from './types'

/** Los estados, en el orden en que se ofrecen como filtro. */
export const ESTADOS_PACIENTE: EstadoPaciente[] = ['En tratamiento', 'Inactivo', 'Sin pagos']

/** Colores de la etiqueta del estado. */
export const ESTILO_ESTADO_PACIENTE: Record<EstadoPaciente, string> = {
  'En tratamiento': 'bg-emerald-50 text-emerald-800',
  Inactivo: 'bg-amber-50 text-amber-800',
  'Sin pagos': 'bg-muted text-muted-foreground',
}
