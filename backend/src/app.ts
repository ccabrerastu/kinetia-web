import cors from 'cors'
import express from 'express'
import { env } from './config/env'
import { LOGO_DIR } from './config/upload'
import { manejarErrores, noEncontrado } from './middlewares/errores'
import routes from './routes'

const app = express()

app.use(cors({ origin: env.CORS_ORIGIN.split(',') }))
app.use(express.json())
app.use('/logo', express.static(LOGO_DIR))
app.use('/api', routes)
app.use(noEncontrado)
app.use(manejarErrores)

export default app
