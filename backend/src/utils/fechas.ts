/** Fecha local de hoy como AAAA-MM-DD. */
export const hoyISO = () => new Date().toLocaleDateString('en-CA')

/** "08:00" -> "08:00:00" (formato TIME de MySQL). */
export const normalizarHora = (hora: string) => (hora.length === 5 ? `${hora}:00` : hora)

export const esFechaReal = (fecha: string) => {
  const date = new Date(`${fecha}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(fecha)
}

export const diasEntre = (desde: string, hasta: string) => (Date.parse(hasta) - Date.parse(desde)) / 86_400_000

/** "AAAA-MM-DD" -> "DD/MM/AAAA" (para mostrar en mensajes). */
export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/')

/** Suma días a una fecha "AAAA-MM-DD". */
export const sumarDias = (fecha: string, dias: number) => {
  const date = new Date(`${fecha}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + dias)
  return date.toISOString().slice(0, 10)
}

/** Día de la semana de una fecha: 1 = lunes ... 7 = domingo (igual que tbHorarioAtencion). */
export const diaDeSemana = (fecha: string) => new Date(`${fecha}T00:00:00Z`).getUTCDay() || 7
