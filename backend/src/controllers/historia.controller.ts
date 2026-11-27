import type { Request, Response } from 'express'
import { usuarioActual } from '../middlewares/auth'
import { busquedaPaginadaSchema, idSchema } from '../schemas/comunes.schema'
import { evaluacionSchema } from '../schemas/historia.schema'
import * as historiaService from '../services/historia.service'

export async function listar(req: Request, res: Response) {
  res.json(await historiaService.listar(busquedaPaginadaSchema.parse(req.query)))
}

export async function obtener(req: Request, res: Response) {
  res.json(await historiaService.obtener(idSchema.parse(req.params.idPaciente)))
}

export async function evaluacion(req: Request, res: Response) {
  res.json(await historiaService.evaluacionDe(idSchema.parse(req.params.idPaciente)))
}

export async function guardarEvaluacion(req: Request, res: Response) {
  const idPaciente = idSchema.parse(req.params.idPaciente)
  res.json(await historiaService.guardarEvaluacion(idPaciente, evaluacionSchema.parse(req.body), usuarioActual(req).idUsuario))
}
