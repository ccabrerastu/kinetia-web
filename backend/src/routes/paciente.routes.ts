import { Router } from 'express'
import * as paciente from '../controllers/paciente.controller'

const router = Router()

router.get('/', paciente.buscar)
router.get('/resumen', paciente.listar)
router.post('/', paciente.registrar)
router.get('/:idPaciente', paciente.obtener)

export default router
