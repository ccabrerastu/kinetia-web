/** Cupos de un bloque horario en una fecha, tal como los entrega GET /api/citas/cupos. */
export interface Cupo {
  /** Inicio del bloque, "HH:MM:SS". */
  hora: string
  capacidad: number
  ocupados: number
  libres: number
}
