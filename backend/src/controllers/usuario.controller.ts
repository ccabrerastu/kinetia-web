import type { Request, Response } from 'express'
import { usuarioActual } from '../middlewares/auth'
import { crearUsuarioSchema } from '../schemas/usuario.schema'
import * as usuarioService from '../services/usuario.service'

export async function listar(_req: Request, res: Response) {
  res.json(await usuarioService.listar())
}

export async function crear(req: Request, res: Response) {
  res.status(201).json(await usuarioService.crear(crearUsuarioSchema.parse(req.body), usuarioActual(req).idUsuario))
}
