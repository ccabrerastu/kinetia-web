import type { Request, Response } from 'express'
import { AppError } from '../errors/AppError'
import { usuarioActual } from '../middlewares/auth'
import { idSchema } from '../schemas/comunes.schema'
import { crearVentaSchema } from '../schemas/venta.schema'
import * as ventaService from '../services/venta.service'
import { eliminarArchivo } from '../utils/archivos'

/** Con comprobante llega como multipart (campo "datos" en JSON + archivo); sin comprobante, como JSON normal. */
function leerDatos(body: unknown): unknown {
  const datos = (body as { datos?: unknown } | undefined)?.datos
  if (typeof datos !== 'string') return body
  try {
    return JSON.parse(datos)
  } catch {
    throw AppError.badRequest('El campo "datos" debe ser un JSON válido')
  }
}

export async function registrar(req: Request, res: Response) {
  try {
    const datos = crearVentaSchema.parse(leerDatos(req.body))
    res.status(201).json(await ventaService.registrar(datos, req.file, usuarioActual(req).idUsuario))
  } catch (error) {
    await eliminarArchivo(req.file?.path) // si la venta falló, el comprobante subido no debe quedar huérfano
    throw error
  }
}

export async function obtener(req: Request, res: Response) {
  res.json(await ventaService.obtenerPorId(idSchema.parse(req.params.idVenta)))
}

export async function comprobante(req: Request, res: Response) {
  const { ruta, nombreOriginal } = await ventaService.obtenerComprobante(idSchema.parse(req.params.idVenta))
  res.sendFile(ruta, { headers: { 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(nombreOriginal)}` } })
}

export async function pendientes(req: Request, res: Response) {
  res.json(await ventaService.pagosPendientes(idSchema.optional().parse(req.query.idPaciente)))
}
