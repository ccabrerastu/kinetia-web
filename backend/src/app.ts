import cors from 'cors'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { env } from './config/env'
import { LOGO_DIR } from './config/upload'
import { openapi } from './docs/openapi'
import { manejarErrores, noEncontrado } from './middlewares/errores'
import routes from './routes'

const app = express()

app.use(cors({ origin: env.CORS_ORIGIN.split(',') }))
app.use(express.json())
app.use('/logo', express.static(LOGO_DIR))

if (env.NODE_ENV !== 'production') {
  app.get('/swagger.json', (_req, res) => res.json(openapi))
  app.use(
    '/swagger',
    swaggerUi.serve,
    swaggerUi.setup(openapi, { customSiteTitle: 'Kinetia API', swaggerOptions: { persistAuthorization: true } }),
  )
}

app.use('/api', routes)
app.use(noEncontrado)
app.use(manejarErrores)

export default app
