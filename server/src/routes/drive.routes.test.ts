import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'

describe('API errors without a database connection', () => {
  it('reports unavailable readiness before MongoDB connects', async () => {
    const response = await request(app).get('/api/v1/health')
    expect(response.status).toBe(503)
    expect(response.body.status).toBe('unavailable')
  })
  it('rejects malformed folder IDs', async () => {
    const response = await request(app).get('/api/v1/contents?folderId=bad')
    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('INVALID_ID')
  })
  it('rejects missing upload files', async () => {
    const response = await request(app).post('/api/v1/files')
    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('FILE_REQUIRED')
  })
})
