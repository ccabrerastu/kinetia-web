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
  /** Solo en un abono: 2 = segundo, 3 = tercero. */
  numeroAbono: number | null
}

/** Paciente al que le falta un abono, tal como lo entrega GET /api/ventas/pendientes. */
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
  /** Qué abono falta: 2 = segundo, 3 = tercero (este último solo en precio regular). */
  numeroAbono: number
  /** Cuándo se registró la venta del primer abono ("AAAA-MM-DD HH:MM:SS"). */
  fechaVenta: string
  idOrigenPrecio: number
  idConvenio: number | null
  /** Lo que falta por pagar; null si la venta no tiene tarifa fija (promoción). */
  saldo: number | null
}

/** Paciente y abono con los que el formulario de pago arranca ya elegidos. */
export interface InicioVenta {
  paciente: Paciente
  abono: PagoPendiente
}

/** Pago ya registrado, con lo necesario para mostrar la confirmación. */
export interface PagoRegistrado {
  venta: Venta
  /** Primera cita agendada junto con el pago (no existe en un segundo abono). */
  cita: { fecha: string; hora: string; fisioterapeuta: string } | null
}

/** Datos que recibe POST /api/ventas (el comprobante viaja aparte, como archivo). */
export interface SolicitudVenta {
  idPaciente: number
  idPaquete: number
  idOrigenPrecio: number
  idConvenio?: number
  montoPagado: number
  idMedioPago: number
  /** Solo en un abono (2.º o 3.º): la venta del primer abono. */
  idVentaOrigen?: number
  /** Solo en ventas nuevas. */
  idPatologias?: number[]
  motivoOtros?: string
  primeraCita?: { idFisioterapeuta: number; fecha: string; hora: string }
}
