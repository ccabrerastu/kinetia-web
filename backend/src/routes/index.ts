import { Router } from 'express'
import * as catalogo from '../controllers/catalogo.controller'
import * as logo from '../controllers/logo.controller'
import { salud } from '../controllers/salud.controller'
import * as usuario from '../controllers/usuario.controller'
import { subirLogo } from '../config/upload'
import { ROLES } from '../config/negocio'
import { autenticar, autorizar } from '../middlewares/auth'
import authRoutes from './auth.routes'
import citaRoutes from './cita.routes'
import historiaRoutes from './historia.routes'
import pacienteRoutes from './paciente.routes'
import ventaRoutes from './venta.routes'

const router = Router()

// Públicas
router.get('/health', salud)
router.use('/auth', authRoutes)

// Requieren sesión
router.use(autenticar)
router.get('/catalogos', catalogo.obtener)
router.use('/pacientes', pacienteRoutes)
router.use('/ventas', ventaRoutes)
router.use('/citas', citaRoutes)
router.use('/historia-clinica', historiaRoutes)

// Solo administrador
router.get('/usuarios', autorizar(ROLES.ADMIN), usuario.listar)
router.post('/usuarios', autorizar(ROLES.ADMIN), usuario.crear)
router.post('/logo', autorizar(ROLES.ADMIN), subirLogo, logo.subir)

export default router
