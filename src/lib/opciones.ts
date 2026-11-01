export interface Opcion {
  value: string
  label: string
}

/** Convierte una lista de catálogo en las opciones de un combo (el valor siempre es texto). */
export const opcionesDe = <T>(lista: T[], valor: (item: T) => number, etiqueta: (item: T) => string): Opcion[] =>
  lista.map((item) => ({ value: String(valor(item)), label: etiqueta(item) }))
