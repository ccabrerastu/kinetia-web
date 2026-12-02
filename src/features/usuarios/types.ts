export interface UsuarioCreado {
  idUsuario: number
  nombres: string
  apellidos: string
  usuario: string
  rol: string
  activo: number
}

export interface SolicitudUsuario {
  nombres: string
  apellidos: string
  usuario: string
  password: string
  idRol: number
}
