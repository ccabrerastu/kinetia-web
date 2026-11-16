import bcrypt from 'bcryptjs'
import { db, type ResultadoEscritura } from '../config/db'
import { COSTO_HASH_PASSWORD } from '../config/negocio'
import { AppError } from '../errors/AppError'
import type { CrearUsuarioDto } from '../schemas/usuario.schema'


export function listar() {
  return db.select(
    `SELECT u.idUsuario, u.nombres, u.apellidos, u.usuario, r.nombre AS rol, u.activo, u.creado_en
     FROM tbUsuario u
     JOIN tbRol r ON r.idRol = u.idRol
     ORDER BY u.apellidos, u.nombres`,
  )
}

/** Crea un usuario del sistema y deja registrado quién lo creó (null solo para el primer administrador). */
export async function crear({ password, ...datos }: CrearUsuarioDto, idUsuarioRegistro: number | null) {
  await db.exigir('SELECT idRol FROM tbRol WHERE idRol = ? AND activo = 1', [datos.idRol], 'El rol no existe')

  const existente = await db.select('SELECT 1 FROM tbUsuario WHERE usuario = ?', [datos.usuario])
  if (existente.length > 0) throw AppError.conflict('Ya existe un usuario con ese nombre de usuario')

  const { insertId } = await db.query<ResultadoEscritura>('INSERT INTO tbUsuario SET ?', [
    { ...datos, password_hash: await bcrypt.hash(password, COSTO_HASH_PASSWORD), idUsuarioRegistro },
  ])

  return db.exigir(
    `SELECT u.idUsuario, u.nombres, u.apellidos, u.usuario, r.nombre AS rol, u.activo
     FROM tbUsuario u JOIN tbRol r ON r.idRol = u.idRol WHERE u.idUsuario = ?`,
    [insertId],
    'Usuario no encontrado',
  )
}
