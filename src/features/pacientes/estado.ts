import type { EstadoPaciente } from './types'

export const SESIONES_PARA_GRATIS = 10
export const SESIONES_AVISO_GRATIS = 2

export type FiltroPaciente = EstadoPaciente | 'Sesión gratis disponible' | 'Por ganarla'

export const FILTROS_PACIENTE: FiltroPaciente[] = ['En tratamiento', 'Inactivo', 'Sin pagos', 'Sesión gratis disponible', 'Por ganarla']

export const ESTILO_ESTADO_PACIENTE: Record<EstadoPaciente, string> = {
  'En tratamiento': 'bg-emerald-50 text-emerald-800',
  Inactivo: 'bg-amber-50 text-amber-800',
  'Sin pagos': 'bg-muted text-muted-foreground',
}
