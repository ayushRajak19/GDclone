import {
  deletePdf as deleteLocalPdf,
  openPdf as openLocalPdf,
  savePdf as saveLocalPdf,
} from './local.storage.js'
import { deleteCloudinaryPdf, openCloudinaryPdf, saveCloudinaryPdf } from './cloudinary.storage.js'

export type StorageProvider = 'local' | 'cloudinary'

export function activeStorageProvider(): StorageProvider {
  const provider = process.env.STORAGE_PROVIDER ?? 'local'
  if (provider !== 'local' && provider !== 'cloudinary') {
    throw new Error('STORAGE_PROVIDER must be local or cloudinary')
  }
  if (provider === 'cloudinary' && !process.env.CLOUDINARY_URL) {
    throw new Error('CLOUDINARY_URL is required for Cloudinary storage')
  }
  return provider
}

export function savePdf(provider: StorageProvider, key: string, bytes: Buffer): Promise<void> {
  if (provider === 'cloudinary') return saveCloudinaryPdf(key, bytes)
  if (provider === 'local') return saveLocalPdf(key, bytes)
  throw new Error('Unsupported storage provider')
}

export function deletePdf(provider: StorageProvider, key: string): Promise<void> {
  if (provider === 'cloudinary') return deleteCloudinaryPdf(key)
  if (provider === 'local') return deleteLocalPdf(key)
  throw new Error('Unsupported storage provider')
}

export function openPdf(provider: StorageProvider, key: string) {
  if (provider === 'cloudinary') return openCloudinaryPdf(key)
  if (provider === 'local') return openLocalPdf(key)
  throw new Error('Unsupported storage provider')
}
