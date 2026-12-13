import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import mongoose from 'mongoose'
import request from 'supertest'
import { mkdtemp, rm, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { Express } from 'express'
import { StoredFile } from '../models/file.model.js'

const uri = process.env.TEST_MONGODB_URI
describe.skipIf(!uri)('persisted Drive workflow', () => {
  let app: Express
  let uploadDir: string
  beforeAll(async () => {
    uploadDir = await mkdtemp(path.join(tmpdir(), 'gdclone-test-'))
    process.env.UPLOAD_DIR = uploadDir
    await mongoose.connect(uri as string, { dbName: `gdclone_test_${Date.now()}` })
    app = (await import('../app.js')).app
  })
  afterAll(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
    await rm(uploadDir, { recursive: true, force: true })
  })

  it('creates, navigates, uploads, streams, renames and deletes a subtree', async () => {
    expect((await request(app).get('/api/v1/health')).status).toBe(200)
    const root = await request(app)
      .post('/api/v1/folders')
      .send({ name: 'Projects', parentId: null })
    expect(root.status).toBe(201)
    const rootId: string = root.body.data.id
    const child = await request(app)
      .post('/api/v1/folders')
      .send({ name: 'Design', parentId: rootId })
    expect(child.status).toBe(201)
    const childId: string = child.body.data.id
    const duplicate = await request(app)
      .post('/api/v1/folders')
      .send({ name: 'Design', parentId: rootId })
    expect(duplicate.status).toBe(201)
    expect(duplicate.body.data.id).not.toBe(childId)
    expect(
      (
        await request(app)
          .post('/api/v1/folders')
          .send({ name: 'Bad parent', parentId: '675b000000000000000000ff' })
      ).status,
    ).toBe(404)
    const invalid = await request(app)
      .post('/api/v1/files')
      .field('folderId', childId)
      .attach('file', Buffer.from('not a pdf'), {
        filename: 'bad.pdf',
        contentType: 'application/pdf',
      })
    expect(invalid.status).toBe(415)
    const oversized = await request(app)
      .post('/api/v1/files')
      .field('folderId', childId)
      .attach('file', Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(10_000_000)]), {
        filename: 'large.pdf',
        contentType: 'application/pdf',
      })
    expect(oversized.status).toBe(413)
    expect(
      (await request(app).get(`/api/v1/contents?folderId=${childId}`)).body.data.files,
    ).toHaveLength(0)
    const uploaded = await request(app)
      .post('/api/v1/files')
      .field('folderId', childId)
      .attach('file', Buffer.from('%PDF-1.4\n%%EOF\n'), {
        filename: 'report.pdf',
        contentType: 'application/pdf',
      })
    expect(uploaded.status).toBe(201)
    const fileId: string = uploaded.body.data.id
    const contents = await request(app).get(`/api/v1/contents?folderId=${childId}`)
    expect(contents.body.data.files).toHaveLength(1)
    const preview = await request(app).get(`/api/v1/files/${fileId}/preview`)
    expect(preview.status).toBe(200)
    expect(preview.headers['content-type']).toMatch(/application\/pdf/)
    expect(preview.headers['content-disposition']).toMatch(/inline/)
    const download = await request(app).get(`/api/v1/files/${fileId}/download`)
    expect(download.status).toBe(200)
    expect(download.headers['content-disposition']).toMatch(/attachment/)
    const stored = await StoredFile.findById(fileId).lean()
    expect(stored).not.toBeNull()
    if (stored) await unlink(path.join(uploadDir, stored.storageKey))
    expect((await request(app).get(`/api/v1/files/${fileId}/download`)).status).toBe(503)
    const renamed = await request(app).patch(`/api/v1/folders/${rootId}`).send({ name: 'Renamed' })
    expect(renamed.body.data.name).toBe('Renamed')
    expect((await request(app).delete(`/api/v1/folders/${rootId}`)).status).toBe(204)
    expect((await request(app).get(`/api/v1/contents?folderId=${childId}`)).status).toBe(404)
    expect((await request(app).get(`/api/v1/files/${fileId}/download`)).status).toBe(404)
  })
})
