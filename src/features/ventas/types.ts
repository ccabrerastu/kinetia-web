import type { Paciente } from '@/features/pacientes/types'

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
  medioPago: string | null
  tieneComprobante: number
  creadoEn: string
  numeroAbono: number | null
}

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
  numeroAbono: number
  fechaVenta: string
  idOrigenPrecio: number
  idConvenio: number | null
  saldo: number | null
}

export interface InicioVenta {
  paciente: Paciente
  abono: PagoPendiente
}

export interface PagoRegistrado {
  venta: Venta
  cita: { fecha: string; hora: string; fisioterapeuta: string } | null
}

export interface SolicitudVenta {
  idPaciente: number
  idPaquete: number
  idOrigenPrecio: number
  idConvenio?: number
  montoPagado: number
  idMedioPago?: number
  idVentaOrigen?: number
  idPatologias?: number[]
  motivoOtros?: string
  primeraCita?: { idFisioterapeuta: number; fecha: string; hora: string }
}

export interface ResumenVenta {
  idVenta: number
  codigoVenta: string
  idVentaOrigen: number | null
  fechaVenta: string
  idPaciente: number
  codigoPaciente: string
  dni: string
  paciente: string
  paquete: string
  origenPrecio: string
  convenio: string | null
  esCanje: number
  precioAplicado: number | null
  precioLista: number | null
  descuento: number | null
  montoPagado: number
  cobrado: number
  saldoPendiente: number | null
  saldoActual: number | null
  numeroPago: number
  pagosDelPaquete: number
  codigoUltimoPago: string
  esUltimoPago: number
  sesionesIncluidas: number
  sesionesUsadas: number
  sesionesPorUsar: number
  motivosConsulta: string | null
}

export interface ListaVentas {
  ventas: ResumenVenta[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}
