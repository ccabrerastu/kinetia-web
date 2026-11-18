import type { Request, Response } from 'express'
import { AppError } from '../errors/AppError'
import { usuarioActual } from '../middlewares/auth'
import { busquedaPaginadaSchema, busquedaSchema, idSchema } from '../schemas/comunes.schema'
import { crearVentaSchema } from '../schemas/venta.schema'
import * as ventaConsultas from '../services/venta.consultas'
import * as ventaService from '../services/venta.service'
import { eliminarArchivo } from '../utils/archivos'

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
    await eliminarArchivo(req.file?.path) 
    throw error
  }
}

export async function listar(req: Request, res: Response) {
  res.json(await ventaConsultas.listarResumen(busquedaPaginadaSchema.parse(req.query)))
}

export async function exportar(req: Request, res: Response) {
  res.json(await ventaConsultas.listarTodos(busquedaSchema.parse(req.query)))
}

export async function obtener(req: Request, res: Response) {
  res.json(await ventaConsultas.obtenerPorId(idSchema.parse(req.params.idVenta)))
}

export async function pagosDelPaquete(req: Request, res: Response) {
  res.json(await ventaConsultas.pagosDelPaquete(idSchema.parse(req.params.idVenta)))
}

export async function comprobante(req: Request, res: Response) {
  const { ruta, nombreOriginal } = await ventaConsultas.obtenerComprobante(idSchema.parse(req.params.idVenta))
  res.sendFile(ruta, { headers: { 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(nombreOriginal)}` } })
}

export async function pendientes(req: Request, res: Response) {
  res.json(await ventaConsultas.pagosPendientes(idSchema.optional().parse(req.query.idPaciente)))
}
