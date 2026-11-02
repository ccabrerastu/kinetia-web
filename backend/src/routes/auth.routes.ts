import { Router } from 'express'
import * as auth from '../controllers/auth.controller'
import { autenticar } from '../middlewares/auth'

const router = Router()

router.post('/login', auth.login)
router.get('/me', autenticar, auth.perfil)
router.patch('/password', autenticar, auth.cambiarContrasena)

export default router
