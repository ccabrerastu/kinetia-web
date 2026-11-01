export interface Usuario {
  idUsuario: number
  nombres: string
  apellidos: string
  rol: string
}

export interface LoginResponse {
  token: string
  usuario: Usuario
}

export type EstadoSesion =
  | { estado: 'cargando'; usuario: null }
  | { estado: 'anonimo'; usuario: null }
  | { estado: 'autenticado'; usuario: Usuario }
