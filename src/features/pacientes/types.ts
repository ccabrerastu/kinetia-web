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

export type EstadoPaciente = 'En tratamiento' | 'Inactivo' | 'Sin pagos'

export interface ResumenPaciente {
  idPaciente: number
  codigoPaciente: string
  paciente: string
  dni: string
  canalCaptacion: string
  convenios: string | null
  motivosConsulta: string | null
  primerProducto: string | null
  numeroPagos: number
  totalPagado: number
  primerPago: string | null
  ultimoPago: string | null
  mesesConPagos: number
  comproPaquete: number
  ultimaSesion: string | null
  sesionesParaGratis: number
  sesionGratis: 'Disponible' | 'Canjeada' | 'Vencida' | null
  gratisVenceEn: string | null
  estado: EstadoPaciente
}

export interface ListaPacientes {
  pacientes: ResumenPaciente[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}
