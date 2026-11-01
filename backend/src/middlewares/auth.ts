import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { AppError } from '../errors/AppError'

export interface UsuarioAutenticado {
  idUsuario: number
  rol: string
}

declare module 'express-serve-static-core' {
  interface Request {
    usuario?: UsuarioAutenticado
  }
}

function leerToken(req: Request): string {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ')
  if (tipo !== 'Bearer' || !token) throw AppError.unauthorized('Inicia sesión para continuar')
  return token
}

export function autenticar(req: Request, _res: Response, next: NextFunction) {
  try {
    const { idUsuario, rol } = jwt.verify(leerToken(req), env.JWT_SECRET) as UsuarioAutenticado
    req.usuario = { idUsuario, rol }
    next()
  } catch (error) {
    next(error instanceof AppError ? error : AppError.unauthorized('Sesión inválida o expirada'))
  }
}

/** Permite el paso solo a los roles indicados. Debe ir después de `autenticar`. */
export const autorizar =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return next(AppError.forbidden('No tienes permiso para esta acción'))
    }
    next()
  }

/** Usuario de la petición; solo se usa en rutas ya protegidas por `autenticar`. */
export function usuarioActual(req: Request): UsuarioAutenticado {
  if (!req.usuario) throw AppError.unauthorized('Inicia sesión para continuar')
  return req.usuario
}
