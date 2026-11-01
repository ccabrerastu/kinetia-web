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
