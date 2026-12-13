import { afterEach, expect, it, vi } from 'vitest'
import { Readable } from 'node:stream'

const mocks = vi.hoisted(() => ({
  save: vi.fn().mockResolvedValue(undefined),
  delete: vi.fn().mockResolvedValue(undefined),
  getMetadata: vi.fn().mockResolvedValue([{}]),
  createReadStream: vi.fn(),
  file: vi.fn(),
}))

vi.mock('firebase-admin/app', () => ({
  applicationDefault: () => ({}),
  getApps: () => [],
  initializeApp: () => ({}),
}))
vi.mock('firebase-admin/storage', () => ({
  getStorage: () => ({ bucket: () => ({ file: mocks.file }) }),
}))

import { deleteFirebasePdf, openFirebasePdf, saveFirebasePdf } from './firebase.storage.js'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

it('uploads and streams a private PDF by generated key', async () => {
  vi.stubEnv('FIREBASE_STORAGE_BUCKET', 'example.firebasestorage.app')
  const stream = Readable.from(['%PDF-'])
  mocks.createReadStream.mockReturnValue(stream)
  mocks.file.mockReturnValue({
    save: mocks.save,
    delete: mocks.delete,
    getMetadata: mocks.getMetadata,
    createReadStream: mocks.createReadStream,
  })
  const key = '8f2a6e2b-3c4d-4c81-bc3f-22ecb4e7d832.pdf'
  await saveFirebasePdf(key, Buffer.from('%PDF-'))
  expect(mocks.file).toHaveBeenCalledWith(key)
  expect(mocks.save).toHaveBeenCalledWith(
    Buffer.from('%PDF-'),
    expect.objectContaining({ contentType: 'application/pdf' }),
  )
  expect((await openFirebasePdf(key)).stream).toBe(stream)
  expect(mocks.getMetadata).toHaveBeenCalled()
  await deleteFirebasePdf(key)
  expect(mocks.delete).toHaveBeenCalled()
})

it('rejects paths instead of generated storage keys', async () => {
  await expect(openFirebasePdf('../private.pdf')).rejects.toThrow('Invalid storage key')
})
