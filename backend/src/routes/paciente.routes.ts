import { Router } from 'express'
import * as paciente from '../controllers/paciente.controller'

const router = Router()

// Las rutas fijas van antes que /:idPaciente
router.get('/', paciente.buscar)
router.get('/resumen', paciente.listar)
router.post('/', paciente.registrar)
router.get('/:idPaciente', paciente.obtener)

export default router
