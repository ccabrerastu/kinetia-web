import { Router } from 'express'
import * as historia from '../controllers/historia.controller'

const router = Router()

router.get('/', historia.listar)
router.get('/:idPaciente', historia.obtener)
router.get('/:idPaciente/evaluacion', historia.evaluacion)
router.put('/:idPaciente/evaluacion', historia.guardarEvaluacion)

export default router
