import {
  deletePdf as deleteLocalPdf,
  openPdf as openLocalPdf,
  savePdf as saveLocalPdf,
} from './local.storage.js'
import { deleteFirebasePdf, openFirebasePdf, saveFirebasePdf } from './firebase.storage.js'
import { deleteCloudinaryPdf, openCloudinaryPdf, saveCloudinaryPdf } from './cloudinary.storage.js'

export type StorageProvider = 'local' | 'firebase' | 'cloudinary'

export function activeStorageProvider(): StorageProvider {
  const provider = process.env.STORAGE_PROVIDER ?? 'local'
  if (provider !== 'local' && provider !== 'firebase' && provider !== 'cloudinary') {
    throw new Error('STORAGE_PROVIDER must be local, firebase, or cloudinary')
  }
  if (provider === 'firebase' && !process.env.FIREBASE_STORAGE_BUCKET) {
    throw new Error('FIREBASE_STORAGE_BUCKET is required for Firebase storage')
  }
  if (provider === 'cloudinary' && !process.env.CLOUDINARY_URL) {
    throw new Error('CLOUDINARY_URL is required for Cloudinary storage')
  }
  return provider
}

export function savePdf(provider: StorageProvider, key: string, bytes: Buffer): Promise<void> {
  if (provider === 'firebase') return saveFirebasePdf(key, bytes)
  if (provider === 'cloudinary') return saveCloudinaryPdf(key, bytes)
  return saveLocalPdf(key, bytes)
}

export function deletePdf(provider: StorageProvider, key: string): Promise<void> {
  if (provider === 'firebase') return deleteFirebasePdf(key)
  if (provider === 'cloudinary') return deleteCloudinaryPdf(key)
  return deleteLocalPdf(key)
}

export function openPdf(provider: StorageProvider, key: string) {
  if (provider === 'firebase') return openFirebasePdf(key)
  if (provider === 'cloudinary') return openCloudinaryPdf(key)
  return openLocalPdf(key)
}
