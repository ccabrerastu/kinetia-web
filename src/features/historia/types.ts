/** Fila de la lista de pacientes de la historia clínica. */
export interface PacienteDeLista {
  idPaciente: number
  codigo: string
  nombres: string
  apellidos: string
  dni: string
}

/** Una página de GET /api/historia-clinica. */
export interface ListaHistoria {
  pacientes: PacienteDeLista[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}

/** Datos personales, tal como se ingresaron al registrar al paciente. */
export interface DatosPersonales extends PacienteDeLista {
  /** "AAAA-MM-DD". */
  fechaNacimiento: string
  telefono: string
  genero: 'femenino' | 'masculino' | 'otro'
  canalCaptacion: string
  /** Username de quien lo registró. */
  registradoPor: string
  creadoEn: string
}

/** Un pago: una venta o un abono. */
export interface PagoHistorial {
  idVenta: number
  codigoVenta: string
  idVentaOrigen: number | null
  /** Cuándo se pagó ("AAAA-MM-DD HH:MM:SS"). */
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

/** Una cita del paciente, también las canceladas y reprogramadas. */
export interface SesionHistorial {
  idCita: number
  fecha: string
  hora: string
  estado: EstadoSesion
  numeroSesion: number
  sesionesTotal: number
  observacionSesion: string | null
  /** 1 si la cita salió de un horario fijo (todas las semanas). */
  esHorarioFijo: number
  /** null en la sesión gratis. */
  codigoVenta: string | null
  paquete: string
  /** Quién atendió. */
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
  /** Fecha de la cita en que la canjeó; null si aún no la usa. */
  canjeadaEl: string | null
}

/** GET /api/historia-clinica/:idPaciente */
export interface HistoriaClinica {
  paciente: DatosPersonales
  pagos: PagoHistorial[]
  sesiones: SesionHistorial[]
  sesionGratis: SesionGratisHistorial | null
}
