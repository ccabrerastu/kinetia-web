/** Reglas de negocio del centro, en un solo lugar. */

export const ROLES = {
  ADMIN: 'admin',
  ASISTENTE: 'asistente',
} as const

/** Una cita solo se puede cancelar hasta estas horas antes de comenzar. */
export const HORAS_MIN_CANCELACION = 1

/** Sesión gratis: sesiones asistidas necesarias... */
export const SESIONES_PARA_SESION_GRATIS = 10

/** ...y meses máximos en los que deben completarse. */
export const MESES_VENTANA_SESION_GRATIS = 6

/** Días, contados desde la 10.ª sesión, para canjear la sesión gratis. */
export const DIAS_VIGENCIA_SESION_GRATIS = 7

/** Qué tan costoso es calcular el hash de una contraseña (más alto = más seguro pero más lento). */
export const COSTO_HASH_PASSWORD = 10

/** Rango máximo de días que se puede consultar en el calendario. */
export const MAX_DIAS_AGENDA = 31

/** Filas por página en las listas (pacientes, ventas, historia clínica). */
export const FILAS_POR_PAGINA = 8

/** Tope de sesiones que un horario fijo puede agendar de una vez. */
export const MAX_SESIONES_HORARIO_FIJO = 60

/** Cuántas sesiones antes de la meta se considera que un paciente "está por ganar" su sesión gratis. */
export const SESIONES_AVISO_SESION_GRATIS = 2
