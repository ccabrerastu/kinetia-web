export type Genero = 'femenino' | 'masculino' | 'otro'

export interface Paciente {
  idPaciente: number
  codigo: string
  nombres: string
  apellidos: string
  dni: string
  fechaNacimiento: string
  telefono: string
  genero: Genero
  canalCaptacion: string
  creadoEn: string
}

/** En qué momento está el paciente: sin pagos todavía, en tratamiento (cita programada o sesión en los últimos 30 días) o inactivo. */
export type EstadoPaciente = 'En tratamiento' | 'Inactivo' | 'Sin pagos'

/** Una fila de la lista de pacientes: cómo llegó, qué compró y cuánto pagó. */
export interface ResumenPaciente {
  idPaciente: number
  codigoPaciente: string
  paciente: string
  dni: string
  canalCaptacion: string
  /** Convenios con los que compró, separados por coma; null si ninguno. */
  convenios: string | null
  motivosConsulta: string | null
  primerProducto: string | null
  /** Cada venta y cada abono cuenta como un pago. */
  numeroPagos: number
  totalPagado: number
  /** "AAAA-MM-DD HH:MM:SS"; null si aún no paga. */
  primerPago: string | null
  ultimoPago: string | null
  mesesConPagos: number
  /** 1 si alguna vez compró un paquete de más de una sesión. */
  comproPaquete: number
  /** Fecha de su última sesión (asistió o faltó); null si no tuvo. */
  ultimaSesion: string | null
  /** Asistencias de los últimos 6 meses a precio regular o convenio: van sumando hacia la sesión gratis. */
  sesionesParaGratis: number
  /** Su sesión gratis, si ya la ganó; null si todavía no. */
  sesionGratis: 'Disponible' | 'Canjeada' | 'Vencida' | null
  /** Hasta cuándo se puede canjear ("AAAA-MM-DD"); null si no la ha ganado. */
  gratisVenceEn: string | null
  estado: EstadoPaciente
}

/** Una página de GET /api/pacientes/resumen. */
export interface ListaPacientes {
  pacientes: ResumenPaciente[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}
