import type { Request, Response } from 'express'
import { usuarioActual } from '../middlewares/auth'
import { idSchema } from '../schemas/comunes.schema'
import { buscarPacientesSchema, crearPacienteSchema, listaPacientesSchema } from '../schemas/paciente.schema'
import * as pacienteConsultas from '../services/paciente.consultas'
import * as pacienteService from '../services/paciente.service'

export async function registrar(req: Request, res: Response) {
  const datos = crearPacienteSchema.parse(req.body)
  res.status(201).json(await pacienteService.registrar(datos, usuarioActual(req).idUsuario))
}

export async function buscar(req: Request, res: Response) {
  res.json(await pacienteService.buscar(buscarPacientesSchema.parse(req.query)))
}

export async function listar(req: Request, res: Response) {
  res.json(await pacienteConsultas.listarResumen(listaPacientesSchema.parse(req.query)))
}

export async function obtener(req: Request, res: Response) {
  res.json(await pacienteService.obtenerPorId(idSchema.parse(req.params.idPaciente)))
}
