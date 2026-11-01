import type { Request, Response } from 'express'
import * as catalogoService from '../services/catalogo.service'

export async function obtener(_req: Request, res: Response) {
  res.json(await catalogoService.obtenerCatalogos())
}
