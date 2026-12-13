import 'dotenv/config'
import { app } from './app.js'
import { connectDb } from './config/db.js'
import mongoose from 'mongoose'
import { activeStorageProvider } from './storage/storage.js'

const port = Number(process.env.PORT ?? 4000)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port number')
}

async function start() {
  activeStorageProvider()
  await connectDb()

  const server = app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`)
  })
  let stopping = false
  const shutdown = async () => {
    if (stopping) return
    stopping = true
    const timeout = setTimeout(() => server.closeAllConnections(), 10_000)
    timeout.unref()
    try {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      )
      await mongoose.disconnect()
    } catch (error) {
      console.error('Shutdown failed:', error)
      process.exitCode = 1
    } finally {
      clearTimeout(timeout)
    }
  }
  process.once('SIGINT', () => {
    void shutdown()
  })
  process.once('SIGTERM', () => {
    void shutdown()
  })
}

start().catch((error) => {
  console.error('Failed to start API:', error)
  process.exitCode = 1
})
