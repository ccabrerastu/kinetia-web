export interface Opcion {
  value: string
  label: string
}

export const opcionesDe = <T>(lista: T[], valor: (item: T) => number, etiqueta: (item: T) => string): Opcion[] =>
  lista.map((item) => ({ value: String(valor(item)), label: etiqueta(item) }))
