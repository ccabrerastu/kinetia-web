import mysql from 'mysql2'
import { AppError } from '../errors/AppError'
import { camelCase } from '../utils/camelCase'
import { env } from './env'

export interface ResultadoEscritura {
  insertId: number
  affectedRows: number
}

export interface Db {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<T>
  select<T = unknown>(sql: string, params?: unknown[]): Promise<T[]>
  exigir<T = unknown>(sql: string, params: unknown[], noEncontrado: string): Promise<T>
}

const TIPOS_DECIMALES = new Set(['DECIMAL', 'NEWDECIMAL'])

const pool = mysql.createPool({
  connectionLimit: 10,
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  charset: 'utf8mb4',
  dateStrings: true,
  typeCast: (campo, siguiente) => {
    if (!TIPOS_DECIMALES.has(campo.type)) return siguiente()
    const valor = campo.string() as string | null
    return valor === null ? null : Number(valor)
  },
})

function crearDb(origen: mysql.Pool | mysql.PoolConnection): Db {
  const query = <T>(sql: string, params: unknown[] = []) =>
    new Promise<T>((resolve, reject) => {
      origen.query(sql, params, (error, filas) => (error ? reject(error) : resolve(filas as T)))
    })

  const select = async <T>(sql: string, params: unknown[] = []) =>
    camelCase<T[]>(await query<unknown[]>(sql, params))

  const exigir = async <T>(sql: string, params: unknown[], noEncontrado: string) => {
    const [fila] = await select<T>(sql, params)
    if (!fila) throw AppError.notFound(noEncontrado)
    return fila
  }

  return { query, select, exigir }
}

export const db = crearDb(pool)

export async function withTransaction<T>(trabajo: (tx: Db) => Promise<T>): Promise<T> {
  const conexion = await new Promise<mysql.PoolConnection>((resolve, reject) => {
    pool.getConnection((error, nueva) => (error ? reject(error) : resolve(nueva)))
  })
  const tx = crearDb(conexion)
  const terminar = (accion: 'beginTransaction' | 'commit') =>
    new Promise<void>((resolve, reject) => {
      conexion[accion]((error) => (error ? reject(error) : resolve()))
    })

  try {
    await tx.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED')
    await terminar('beginTransaction')
    const resultado = await trabajo(tx)
    await terminar('commit')
    return resultado
  } catch (error) {
    await new Promise<void>((resolve) => conexion.rollback(() => resolve()))
    throw error
  } finally {
    conexion.release()
  }
}

export const cerrarPool = () => new Promise<void>((resolve) => pool.end(() => resolve()))
