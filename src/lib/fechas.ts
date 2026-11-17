import { capitalizar } from './texto'

/**
 * Cálculos con fechas "AAAA-MM-DD". Se hacen siempre en UTC para que la zona horaria
 * o el horario de verano nunca muevan un día.
 */

const MS_POR_DIA = 86_400_000

const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`)

/** Suma (o resta, con negativos) días a una fecha. */
export const sumarDias = (iso: string, dias: number) =>
  new Date(aFecha(iso).getTime() + dias * MS_POR_DIA).toISOString().slice(0, 10)

/** Lunes de la semana a la que pertenece la fecha (el domingo cuenta como el final de su semana). */
export function lunesDe(iso: string) {
  const dia = aFecha(iso).getUTCDay() // 0 = domingo
  return sumarDias(iso, dia === 0 ? -6 : 1 - dia)
}

/** Semana que se muestra al abrir la agenda: la de hoy; el domingo ya no hay atención, así que la que viene. */
export const semanaInicial = (hoy: string) => (aFecha(hoy).getUTCDay() === 0 ? sumarDias(hoy, 1) : lunesDe(hoy))

const formato = (opciones: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-PE', { ...opciones, timeZone: 'UTC' })
const NOMBRE_CORTO = formato({ weekday: 'short' })
const MES_CORTO = formato({ month: 'short' })
const NOMBRE_LARGO = formato({ weekday: 'long' })
const DIA_Y_MES = formato({ day: 'numeric', month: 'long' })
const FECHA_COMPLETA = formato({ day: 'numeric', month: 'long', year: 'numeric' })

/** "Lun", "Mar"... */
export const nombreCortoDia = (iso: string) => capitalizar(NOMBRE_CORTO.format(aFecha(iso)).replace('.', ''))

/** 2026-10-05 -> "oct-26" */
export const mesCorto = (iso: string) => `${MES_CORTO.format(aFecha(iso)).replace('.', '').toLowerCase()}-${iso.slice(2, 4)}`

/** "lunes", "martes"... */
export const nombreLargoDia = (iso: string) => NOMBRE_LARGO.format(aFecha(iso))

/** Posición del día en la semana: 1 = lunes ... 7 = domingo. */
export const diaDeSemana = (iso: string) => ((aFecha(iso).getUTCDay() + 6) % 7) + 1

/** "Domingo 8 de noviembre de 2026" */
export const fechaLarga = (iso: string) => capitalizar(`${nombreLargoDia(iso)} ${FECHA_COMPLETA.format(aFecha(iso))}`)

/** 2026-11-05 -> 5 */
export const numeroDia = (iso: string) => aFecha(iso).getUTCDate()

/** Rango de la semana: "2 – 7 de noviembre de 2026" o "30 de noviembre – 5 de diciembre de 2026". */
export function rangoSemana(lunes: string, ultimoDia = sumarDias(lunes, 5)) {
  const mismoMes = lunes.slice(0, 7) === ultimoDia.slice(0, 7)
  const inicio = mismoMes ? String(numeroDia(lunes)) : DIA_Y_MES.format(aFecha(lunes))
  return `${inicio} – ${FECHA_COMPLETA.format(aFecha(ultimoDia))}`
}
