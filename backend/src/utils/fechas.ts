export const hoyISO = () => new Date().toLocaleDateString('en-CA')

export const normalizarHora = (hora: string) => (hora.length === 5 ? `${hora}:00` : hora)

export const esFechaReal = (fecha: string) => {
  const date = new Date(`${fecha}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(fecha)
}

export const diasEntre = (desde: string, hasta: string) => (Date.parse(hasta) - Date.parse(desde)) / 86_400_000

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/')

export const sumarDias = (fecha: string, dias: number) => {
  const date = new Date(`${fecha}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + dias)
  return date.toISOString().slice(0, 10)
}

export const diaDeSemana = (fecha: string) => new Date(`${fecha}T00:00:00Z`).getUTCDay() || 7
