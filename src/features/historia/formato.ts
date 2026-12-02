import { formatearFecha, formatearFechaHora, formatearHora, hoyISO } from '@/lib/texto'
import type { DatosPersonales, EstadoSesion, PagoHistorial, SesionHistorial } from './types'

export const nombreCompleto = ({ nombres, apellidos }: Pick<DatosPersonales, 'nombres' | 'apellidos'>) => `${nombres} ${apellidos}`

export const ETIQUETA_GENERO: Record<DatosPersonales['genero'], string> = {
  femenino: 'Femenino',
  masculino: 'Masculino',
  otro: 'Otro',
}

export function calcularEdad(fechaNacimiento: string, hoy = hoyISO()): number {
  const [anioNac, mesNac, diaNac] = fechaNacimiento.split('-').map(Number)
  const [anio, mes, dia] = hoy.split('-').map(Number)
  return anio - anioNac - (mes < mesNac || (mes === mesNac && dia < diaNac) ? 1 : 0)
}

export const fechaNacimientoConEdad = (fechaNacimiento: string) =>
  `${formatearFecha(fechaNacimiento)} (${calcularEdad(fechaNacimiento)} años)`

export function motivoDeConsulta(pago: PagoHistorial): string | null {
  if (!pago.motivosConsulta) return null
  return pago.motivoOtros ? `${pago.motivosConsulta} (${pago.motivoOtros})` : pago.motivosConsulta
}

export const origenDelPrecio = (pago: PagoHistorial) => (pago.convenio ? `${pago.origenPrecio} (${pago.convenio})` : pago.origenPrecio)

export const fechaDelPago = (pago: PagoHistorial) => formatearFechaHora(pago.fechaPago)

export const fechaDeLaSesion = (sesion: SesionHistorial) => formatearFecha(sesion.fecha)

export const horaDeLaSesion = (sesion: SesionHistorial) => formatearHora(sesion.hora)

export function etiquetaEstado(sesion: SesionHistorial): string {
  if (sesion.estado === 'cancelada') return sesion.esReprogramacion ? 'Reprogramada' : 'Cancelada'
  return { programada: 'Programada', asistio: 'Asistió', no_asistio: 'No asistió' }[sesion.estado]
}

export function etiquetaNumeroSesion(sesion: SesionHistorial): string {
  if (sesion.estado === 'cancelada') return '-'
  return sesion.codigoVenta === null ? 'Gratis' : `${sesion.numeroSesion} de ${sesion.sesionesTotal}`
}

export function notasDeLaSesion(sesion: SesionHistorial): string[] {
  const notas: string[] = []
  if (sesion.observacionSesion) notas.push(sesion.observacionSesion)
  if (sesion.esHorarioFijo) notas.push('Horario fijo')
  if (sesion.estado === 'cancelada') {
    if (sesion.esReprogramacion) {
      notas.push(`${sesion.cancelacionObs ?? 'Reprogramada'}${sesion.motivoCancelacion ? ` · Motivo: ${sesion.motivoCancelacion}` : ''}`)
    } else {
      notas.push(`Cancelada: ${sesion.motivoCancelacion}${sesion.cancelacionObs ? ` (${sesion.cancelacionObs})` : ''}`)
    }
  }
  if (sesion.idCitaOrigen !== null && sesion.reprogramadaDeFecha) {
    notas.push(`Reprogramada desde el ${formatearFecha(sesion.reprogramadaDeFecha)}${sesion.reprogramadaDeHora ? ` a las ${formatearHora(sesion.reprogramadaDeHora)}` : ''}`)
  }
  return notas
}

export const ESTILO_ETIQUETA_ESTADO: Record<EstadoSesion, string> = {
  programada: 'bg-brand-50 text-brand-800',
  asistio: 'bg-emerald-50 text-emerald-800',
  no_asistio: 'bg-destructive-soft text-red-900',
  cancelada: 'bg-muted text-muted-foreground',
}
