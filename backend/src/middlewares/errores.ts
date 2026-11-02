import type { NextFunction, Request, Response } from 'express'
import multer from 'multer'
import { ZodError } from 'zod'
import { AppError } from '../errors/AppError'

const MENSAJES_MULTER: Record<string, string> = {
  LIMIT_FILE_SIZE: 'El archivo supera el tamaño permitido',
  LIMIT_UNEXPECTED_FILE: 'Campo de archivo no esperado',
}

const esErrorMysql = (error: unknown, codigo: string) => (error as { code?: string })?.code === codigo

export function noEncontrado(_req: Request, _res: Response, next: NextFunction) {
  next(AppError.notFound('Ruta no encontrada'))
}

export function manejarErrores(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: error.message, ...(error.detalles && { detalles: error.detalles }) })
  }
  if (error instanceof ZodError) {
    const detalles = error.issues.map((problema) => ({
      campo: problema.path.join('.'),
      mensaje: problema.message,
    }))
    return res.status(400).json({ error: detalles[0]?.mensaje ?? 'Datos inválidos', detalles })
  }
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: MENSAJES_MULTER[error.code] ?? 'No se pudo procesar el archivo' })
  }
  if (esErrorMysql(error, 'ER_DUP_ENTRY')) {
    return res.status(409).json({ error: 'Ya existe un registro con esos datos' })
  }

  console.error(error)
  res.status(500).json({ error: 'Error interno del servidor' })
}
