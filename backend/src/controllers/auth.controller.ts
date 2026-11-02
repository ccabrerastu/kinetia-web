import type { Request, Response } from 'express'
import { usuarioActual } from '../middlewares/auth'
import { cambiarContrasenaSchema, loginSchema } from '../schemas/auth.schema'
import * as authService from '../services/auth.service'

export async function login(req: Request, res: Response) {
  res.json(await authService.iniciarSesion(loginSchema.parse(req.body)))
}

export async function perfil(req: Request, res: Response) {
  res.json(await authService.obtenerPerfil(usuarioActual(req).idUsuario))
}

export async function cambiarContrasena(req: Request, res: Response) {
  await authService.cambiarContrasena(usuarioActual(req).idUsuario, cambiarContrasenaSchema.parse(req.body))
  res.json({ ok: true })
}
