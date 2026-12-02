import { Router } from 'express'
import * as venta from '../controllers/venta.controller'
import { subirComprobante } from '../config/upload'

const router = Router()

router.get('/', venta.listar)
router.get('/exportar', venta.exportar)
router.get('/pendientes', venta.pendientes)
router.post('/', subirComprobante, venta.registrar)
router.get('/:idVenta', venta.obtener)
router.get('/:idVenta/pagos', venta.pagosDelPaquete)
router.get('/:idVenta/comprobante', venta.comprobante)

export default router
