import type { EstadoPaciente } from './types'

/** Asistencias que dan la sesión gratis y desde cuántas faltantes se avisa (igual que en el servidor). */
export const SESIONES_PARA_GRATIS = 10
export const SESIONES_AVISO_GRATIS = 2

/** Por qué se puede filtrar la lista: un estado o la situación de la sesión gratis. */
export type FiltroPaciente = EstadoPaciente | 'Sesión gratis disponible' | 'Por ganarla'

/** Los filtros, en el orden en que se ofrecen (después de "Todos"). */
export const FILTROS_PACIENTE: FiltroPaciente[] = ['En tratamiento', 'Inactivo', 'Sin pagos', 'Sesión gratis disponible', 'Por ganarla']

/** Colores de la etiqueta del estado. */
export const ESTILO_ESTADO_PACIENTE: Record<EstadoPaciente, string> = {
  'En tratamiento': 'bg-emerald-50 text-emerald-800',
  Inactivo: 'bg-amber-50 text-amber-800',
  'Sin pagos': 'bg-muted text-muted-foreground',
}
