import bcrypt from 'bcryptjs'
import jwt, { type SignOptions } from 'jsonwebtoken'
import { db } from '../config/db'
import { COSTO_HASH_PASSWORD } from '../config/negocio'
import { env } from '../config/env'
import { AppError } from '../errors/AppError'
import type { CambiarContrasenaDto, LoginDto } from '../schemas/auth.schema'

interface UsuarioConClave {
  idUsuario: number
  nombres: string
  apellidos: string
  passwordHash: string
  rol: string
}

export type PerfilUsuario = Omit<UsuarioConClave, 'passwordHash'>

const SELECT_USUARIO = `
  SELECT u.idUsuario, u.nombres, u.apellidos, u.password_hash, r.nombre AS rol
  FROM tbUsuario u
  JOIN tbRol r ON r.idRol = u.idRol
  WHERE u.activo = 1 AND r.activo = 1`

const aPerfil = ({ passwordHash: _omitido, ...perfil }: UsuarioConClave): PerfilUsuario => perfil

export async function iniciarSesion({ usuario, password }: LoginDto) {
  const [registro] = await db.select<UsuarioConClave>(`${SELECT_USUARIO} AND u.usuario = ?`, [usuario])

  if (!registro || !(await bcrypt.compare(password, registro.passwordHash))) {
    throw AppError.unauthorized('Usuario o contraseña incorrectos')
  }

  const token = jwt.sign({ idUsuario: registro.idUsuario, rol: registro.rol }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  })
  return { token, usuario: aPerfil(registro) }
}

export async function obtenerPerfil(idUsuario: number): Promise<PerfilUsuario> {
  const registro = await db.exigir<UsuarioConClave>(
    `${SELECT_USUARIO} AND u.idUsuario = ?`,
    [idUsuario],
    'El usuario ya no existe o fue desactivado',
  )
  return aPerfil(registro)
}

/** Cambia la contraseña de quien tiene la sesión abierta, pidiendo antes la actual. */
export async function cambiarContrasena(idUsuario: number, { contrasenaActual, contrasenaNueva }: CambiarContrasenaDto) {
  const usuario = await db.exigir<{ passwordHash: string }>(
    'SELECT password_hash FROM tbUsuario WHERE idUsuario = ? AND activo = 1',
    [idUsuario],
    'El usuario ya no existe o fue desactivado',
  )
  // Error 400 y no 401: un 401 con sesión abierta significa "sesión vencida" y cerraría la sesión
  if (!(await bcrypt.compare(contrasenaActual, usuario.passwordHash))) {
    throw AppError.campoInvalido('contrasenaActual', 'La contraseña actual es incorrecta')
  }
  await db.query('UPDATE tbUsuario SET password_hash = ? WHERE idUsuario = ?', [
    await bcrypt.hash(contrasenaNueva, COSTO_HASH_PASSWORD),
    idUsuario,
  ])
}
