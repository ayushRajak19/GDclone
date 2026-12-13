import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app'
import { getStorage } from 'firebase-admin/storage'

function bucket() {
  const name = process.env.FIREBASE_STORAGE_BUCKET
  if (!name || name.startsWith('gs://')) {
    throw new Error('FIREBASE_STORAGE_BUCKET must be a bucket name without gs://')
  }
  const app =
    getApps()[0] ?? initializeApp({ credential: applicationDefault(), storageBucket: name })
  return getStorage(app).bucket(name)
}

function file(key: string) {
  if (!/^[a-f\d-]{36}\.pdf$/.test(key)) throw new Error('Invalid storage key')
  return bucket().file(key)
}

export async function saveFirebasePdf(key: string, bytes: Buffer): Promise<void> {
  await file(key).save(bytes, {
    resumable: false,
    contentType: 'application/pdf',
    preconditionOpts: { ifGenerationMatch: 0 },
  })
}

export async function deleteFirebasePdf(key: string): Promise<void> {
  await file(key).delete()
}

export async function openFirebasePdf(key: string) {
  const stored = file(key)
  await stored.getMetadata()
  return { stream: stored.createReadStream() }
}
