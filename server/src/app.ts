import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { errorHandler } from './middleware/error-handler.js'
import { healthRouter } from './routes/health.routes.js'
import { driveRouter } from './routes/drive.routes.js'

export const app = express()

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }))
app.use(helmet())
app.use(pinoHttp({ autoLogging: process.env.NODE_ENV !== 'test' }))
app.use(express.json({ limit: '32kb' }))

app.use('/api', healthRouter)
app.use('/api/v1', healthRouter)
app.use('/api/v1', driveRouter)
app.use(errorHandler)
