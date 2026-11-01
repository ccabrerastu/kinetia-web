/**
 * Cuadrícula de campos de un formulario: una columna en celular, dos desde tableta.
 * `grid-cols-1` es necesario: sin él, un texto largo ensancha la columna y el campo se sale de la tarjeta.
 */
export const CUADRICULA_FORMULARIO = 'grid grid-cols-1 gap-5 sm:grid-cols-2'

/** Aro de foco para elementos sobre fondo azul oscuro (barra superior y menú). */
export const ANILLO_FOCO_OSCURO = 'focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none'
