import { Router } from 'express'
import * as cita from '../controllers/cita.controller'

const router = Router()

// Las rutas fijas van antes que /:idCita
router.get('/hoy', cita.hoy)
router.get('/agenda', cita.agenda)
router.get('/cupos', cita.cupos)
router.get('/sesiones', cita.sesiones)
router.get('/sesiones-gratis', cita.sesionesGratis)
router.post('/', cita.agendar)
router.post('/horario-fijo', cita.agendarHorarioFijo)
router.post('/:idCita/cancelar', cita.cancelar)
router.post('/:idCita/reprogramar', cita.reprogramar)
router.patch('/:idCita/asistencia', cita.marcarAsistencia)

export default router
