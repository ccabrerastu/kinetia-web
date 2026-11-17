import type { Request, Response } from 'express'
import { busquedaPaginadaSchema, idSchema } from '../schemas/comunes.schema'
import * as historiaService from '../services/historia.service'

export async function listar(req: Request, res: Response) {
  res.json(await historiaService.listar(busquedaPaginadaSchema.parse(req.query)))
}

export async function obtener(req: Request, res: Response) {
  res.json(await historiaService.obtener(idSchema.parse(req.params.idPaciente)))
}
