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
  /** null en un canje: no hay pago. */
  medioPago: string | null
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
  /** No se envía en un canje. */
  idMedioPago?: number
  /** Solo en un abono (2.º o 3.º): la venta del primer abono. */
  idVentaOrigen?: number
  /** Solo en ventas nuevas. */
  idPatologias?: number[]
  motivoOtros?: string
  primeraCita?: { idFisioterapeuta: number; fecha: string; hora: string }
}

/** Un pago de la lista "Ventas" (una venta o un abono), tal como lo entrega GET /api/ventas. */
export interface ResumenVenta {
  idVenta: number
  codigoVenta: string
  /** En un abono: la venta que lo originó. */
  idVentaOrigen: number | null
  /** Cuándo se vendió ("AAAA-MM-DD HH:MM:SS"). */
  fechaVenta: string
  idPaciente: number
  codigoPaciente: string
  dni: string
  paciente: string
  paquete: string
  origenPrecio: string
  convenio: string | null
  /** 1 si fue un canje (S/ 0). */
  esCanje: number
  precioAplicado: number | null
  precioLista: number | null
  descuento: number | null
  /** Lo pagado en este pago. */
  montoPagado: number
  /** Lo acumulado de la venta hasta este pago (el primer pago y los abonos). */
  cobrado: number
  /** Lo que faltaba cobrar en ese momento; null si no tiene tarifa fija. */
  saldoPendiente: number | null
  /** Lo que falta hoy por cobrar de todo el paquete (igual en cada pago de la misma venta); null si no hay tarifa fija. */
  saldoActual: number | null
  /** Posición de este pago en el paquete: 1 = la venta, 2 = segundo abono... */
  numeroPago: number
  /** Cuántos pagos tiene el paquete en total. */
  pagosDelPaquete: number
  /** Código del último pago del paquete (el que lo completó, si ya está pagado). */
  codigoUltimoPago: string
  /** 1 si no hay un abono posterior: ahí queda el saldo vigente. */
  esUltimoPago: number
  sesionesIncluidas: number
  sesionesUsadas: number
  sesionesPorUsar: number
  motivosConsulta: string | null
}

/** Una página de GET /api/ventas (12 pagos). */
export interface ListaVentas {
  ventas: ResumenVenta[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}
