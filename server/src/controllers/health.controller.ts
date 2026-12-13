import type { Request, Response } from 'express'
import mongoose from 'mongoose'

export function getHealth(_request: Request, response: Response): void {
  const ready = mongoose.connection.readyState === 1
  response.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' })
}
