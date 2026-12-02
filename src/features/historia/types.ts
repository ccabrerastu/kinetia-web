import type { DatosEvaluacion } from './evaluacion'

export interface PacienteDeLista {
  idPaciente: number
  codigo: string
  nombres: string
  apellidos: string
  dni: string
}

export interface PacienteConEvaluacion extends PacienteDeLista {
  evaluacionCompleta: number
}

export interface ListaHistoria {
  pacientes: PacienteConEvaluacion[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}

export interface DatosPersonales extends PacienteDeLista {
  fechaNacimiento: string
  telefono: string
  genero: 'femenino' | 'masculino' | 'otro'
  canalCaptacion: string
  registradoPor: string
  creadoEn: string
}

export interface PagoHistorial {
  idVenta: number
  codigoVenta: string
  idVentaOrigen: number | null
  fechaPago: string
  paquete: string
  sesionesPaquete: number
  numeroAbono: number | null
  origenPrecio: string
  convenio: string | null
  precioLista: number | null
  precioAplicado: number | null
  montoPagado: number
  medioPago: string
  tieneComprobante: number
  motivosConsulta: string | null
  motivoOtros: string | null
  registradoPor: string
}

export type EstadoSesion = 'programada' | 'asistio' | 'no_asistio' | 'cancelada'

export interface SesionHistorial {
  idCita: number
  fecha: string
  hora: string
  estado: EstadoSesion
  numeroSesion: number
  sesionesTotal: number
  observacionSesion: string | null
  esHorarioFijo: number
  codigoVenta: string | null
  paquete: string
  fisioterapeuta: string
  motivoCancelacion: string | null
  esReprogramacion: number | null
  cancelacionObs: string | null
  canceladoPor: string | null
  asistenciaMarcadaPor: string | null
  idCitaOrigen: number | null
  reprogramadaDeFecha: string | null
  reprogramadaDeHora: string | null
  reprogramadaAFecha: string | null
  reprogramadaAHora: string | null
  registradoPor: string
}

export interface SesionGratisHistorial {
  ganadaEn: string
  venceEn: string
  canjeadaEl: string | null
}

export interface Evaluacion extends DatosEvaluacion {
  completa: number
  registradoPor: string
  creadoEn: string
  actualizadoPor: string
  actualizadoEn: string
}

export interface HistoriaClinica {
  paciente: DatosPersonales
  evaluacion: Evaluacion | null
  pagos: PagoHistorial[]
  sesiones: SesionHistorial[]
  sesionGratis: SesionGratisHistorial | null
}
