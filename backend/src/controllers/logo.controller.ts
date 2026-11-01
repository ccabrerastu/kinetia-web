import type { Request, Response } from 'express'
import { AppError } from '../errors/AppError'
import * as logoService from '../services/logo.service'

export async function subir(req: Request, res: Response) {
  if (!req.file) throw AppError.badRequest('Selecciona la imagen del logo')
  res.json({ url: await logoService.reemplazarLogo(req.file.filename) })
}
