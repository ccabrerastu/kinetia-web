/** Usuario recién creado, tal como lo entrega POST /api/usuarios. */
export interface UsuarioCreado {
  idUsuario: number
  nombres: string
  apellidos: string
  usuario: string
  rol: string
  activo: number
}

/** Datos que recibe POST /api/usuarios. */
export interface SolicitudUsuario {
  nombres: string
  apellidos: string
  usuario: string
  password: string
  idRol: number
}
