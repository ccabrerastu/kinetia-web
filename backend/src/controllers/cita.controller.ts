import type { Request, Response } from 'express'
import { usuarioActual } from '../middlewares/auth'
import {
  agendaSchema,
  agendarCitaSchema,
  asistenciaCitaSchema,
  buscarSesionesSchema,
  cancelarCitaSchema,
  cuposSchema,
  horarioFijoSchema,
  reprogramarCitaSchema,
} from '../schemas/cita.schema'
import { idSchema } from '../schemas/comunes.schema'
import * as citaService from '../services/cita.service'
import * as horarioFijoService from '../services/horarioFijo.service'

export async function agendar(req: Request, res: Response) {
  const datos = agendarCitaSchema.parse(req.body)
  res.status(201).json(await citaService.agendar(datos, usuarioActual(req).idUsuario))
}

export async function agendarHorarioFijo(req: Request, res: Response) {
  const datos = horarioFijoSchema.parse(req.body)
  res.status(201).json(await horarioFijoService.crear(datos, usuarioActual(req).idUsuario))
}

export async function cancelar(req: Request, res: Response) {
  const idCita = idSchema.parse(req.params.idCita)
  res.json(await citaService.cancelar(idCita, cancelarCitaSchema.parse(req.body), usuarioActual(req).idUsuario))
}

export async function reprogramar(req: Request, res: Response) {
  const idCita = idSchema.parse(req.params.idCita)
  const datos = reprogramarCitaSchema.parse(req.body)
  res.status(201).json(await citaService.reprogramar(idCita, datos, usuarioActual(req).idUsuario))
}

export async function marcarAsistencia(req: Request, res: Response) {
  const idCita = idSchema.parse(req.params.idCita)
  res.json(await citaService.marcarAsistencia(idCita, asistenciaCitaSchema.parse(req.body), usuarioActual(req).idUsuario))
}

export async function hoy(_req: Request, res: Response) {
  res.json(await citaService.agendaDelDia())
}

export async function agenda(req: Request, res: Response) {
  res.json(await citaService.agenda(agendaSchema.parse(req.query)))
}

export async function cupos(req: Request, res: Response) {
  res.json(await citaService.cupos(cuposSchema.parse(req.query).fecha))
}

export async function sesiones(req: Request, res: Response) {
  res.json(await citaService.sesiones(buscarSesionesSchema.parse(req.query)))
}

export async function sesionesGratis(req: Request, res: Response) {
  res.json(await citaService.sesionesGratis(buscarSesionesSchema.parse(req.query)))
}
