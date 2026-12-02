import { capitalizar } from './texto'

const MS_POR_DIA = 86_400_000

const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`)

export const sumarDias = (iso: string, dias: number) =>
  new Date(aFecha(iso).getTime() + dias * MS_POR_DIA).toISOString().slice(0, 10)

export function lunesDe(iso: string) {
  const dia = aFecha(iso).getUTCDay()
  return sumarDias(iso, dia === 0 ? -6 : 1 - dia)
}

export const semanaInicial = (hoy: string) => (aFecha(hoy).getUTCDay() === 0 ? sumarDias(hoy, 1) : lunesDe(hoy))

const formato = (opciones: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-PE', { ...opciones, timeZone: 'UTC' })
const NOMBRE_CORTO = formato({ weekday: 'short' })
const MES_CORTO = formato({ month: 'short' })
const NOMBRE_LARGO = formato({ weekday: 'long' })
const DIA_Y_MES = formato({ day: 'numeric', month: 'long' })
const FECHA_COMPLETA = formato({ day: 'numeric', month: 'long', year: 'numeric' })

export const nombreCortoDia = (iso: string) => capitalizar(NOMBRE_CORTO.format(aFecha(iso)).replace('.', ''))

export const mesCorto = (iso: string) => `${MES_CORTO.format(aFecha(iso)).replace('.', '').toLowerCase()}-${iso.slice(2, 4)}`

export const nombreLargoDia = (iso: string) => NOMBRE_LARGO.format(aFecha(iso))

export const diaDeSemana = (iso: string) => ((aFecha(iso).getUTCDay() + 6) % 7) + 1

export const fechaLarga = (iso: string) => capitalizar(`${nombreLargoDia(iso)} ${FECHA_COMPLETA.format(aFecha(iso))}`)

export const numeroDia = (iso: string) => aFecha(iso).getUTCDate()

export function rangoSemana(lunes: string, ultimoDia = sumarDias(lunes, 5)) {
  const mismoMes = lunes.slice(0, 7) === ultimoDia.slice(0, 7)
  const inicio = mismoMes ? String(numeroDia(lunes)) : DIA_Y_MES.format(aFecha(lunes))
  return `${inicio} – ${FECHA_COMPLETA.format(aFecha(ultimoDia))}`
}
