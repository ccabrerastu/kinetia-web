import type { CitaDeAgenda } from '@/features/citas/types'

export const ETIQUETA_ESTADO: Record<CitaDeAgenda['estado'], string> = {
  programada: 'Programada',
  asistio: 'Asistió',
  no_asistio: 'No asistió',
}

/** Colores por estado de la cita: la franja izquierda y el fondo. */
export const ESTILO_ESTADO: Record<CitaDeAgenda['estado'], string> = {
  programada: 'border-brand-500 bg-brand-50 text-brand-900',
  asistio: 'border-emerald-500 bg-emerald-50 text-emerald-900',
  no_asistio: 'border-destructive bg-destructive-soft text-red-900',
}

/** "Sesión 2/10", o "Gratis" si es la sesión de premio. */
export const etiquetaSesion = (cita: CitaDeAgenda) =>
  cita.esSesionGratis ? 'Gratis' : `Sesión ${cita.numeroSesion}/${cita.sesionesTotal}`
