import { Router } from 'express'
import * as venta from '../controllers/venta.controller'
import { subirComprobante } from '../config/upload'

const router = Router()

// Las rutas fijas van antes que /:idVenta
router.get('/pendientes', venta.pendientes)
router.post('/', subirComprobante, venta.registrar)
router.get('/:idVenta', venta.obtener)
router.get('/:idVenta/comprobante', venta.comprobante)

export default router
