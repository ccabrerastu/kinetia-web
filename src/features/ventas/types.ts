import type { Paciente } from '@/features/pacientes/types'

/** Venta registrada, tal como la entrega POST /api/ventas. */
export interface Venta {
  idVenta: number
  codigo: string
  idVentaOrigen: number | null
  idPaciente: number
  codigoPaciente: string
  paciente: string
  paquete: string
  origenPrecio: string
  precioLista: number | null
  precioAplicado: number | null
  montoPagado: number
  medioPago: string
  tieneComprobante: number
  creadoEn: string
}

/** Paciente que aún debe su segundo abono, tal como lo entrega GET /api/ventas/pendientes. */
export interface PagoPendiente {
  idVenta: number
  codigoVenta: string
  idPaciente: number
  codigoPaciente: string
  paciente: string
  telefono: string
  paquetePagado: string
  idPaquetePendiente: number
  paquetePendiente: string
  /** Cuándo se registró la venta del primer abono ("AAAA-MM-DD HH:MM:SS"). */
  fechaVenta: string
  idOrigenPrecio: number
  idConvenio: number | null
  /** Lo que falta por pagar; null si la venta no tiene tarifa fija (promoción). */
  saldo: number | null
}

/** Paciente y segundo abono con los que el formulario de pago arranca ya elegidos. */
export interface InicioVenta {
  paciente: Paciente
  abono: PagoPendiente
}

/** Datos que recibe POST /api/ventas (el comprobante viaja aparte, como archivo). */
export interface SolicitudVenta {
  idPaciente: number
  idPaquete: number
  idOrigenPrecio: number
  idConvenio?: number
  montoPagado: number
  idMedioPago: number
  /** Solo en el segundo abono: la venta del primer abono. */
  idVentaOrigen?: number
  /** Solo en ventas nuevas. */
  idPatologias?: number[]
  motivoOtros?: string
  primeraCita?: { idFisioterapeuta: number; fecha: string; hora: string }
}
