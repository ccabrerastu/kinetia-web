import { Router } from 'express'
import * as historia from '../controllers/historia.controller'

const router = Router()

router.get('/', historia.listar)
router.get('/:idPaciente', historia.obtener)

export default router
