import https from 'node:https'
import type { Readable } from 'node:stream'
import { v2 as cloudinary } from 'cloudinary'

function configure() {
  const value = process.env.CLOUDINARY_URL
  if (!value) throw new Error('CLOUDINARY_URL is required for Cloudinary storage')
  const url = new URL(value)
  if (url.protocol !== 'cloudinary:' || !url.hostname || !url.username || !url.password) {
    throw new Error('CLOUDINARY_URL is invalid')
  }
  cloudinary.config({
    cloud_name: url.hostname,
    api_key: decodeURIComponent(url.username),
    api_secret: decodeURIComponent(url.password),
    secure: true,
  })
}

function requireKey(key: string) {
  if (!/^[a-f\d-]{36}\.pdf$/.test(key)) throw new Error('Invalid storage key')
}

export async function saveCloudinaryPdf(key: string, bytes: Buffer): Promise<void> {
  requireKey(key)
  configure()
  await new Promise<void>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'raw', public_id: key, overwrite: false, unique_filename: false },
      (error, result) => {
        if (error) reject(error)
        else if (result?.public_id === key) resolve()
        else reject(new Error('Cloudinary returned an unexpected upload response'))
      },
    )
    stream.on('error', reject)
    stream.end(bytes)
  })
}

export async function deleteCloudinaryPdf(key: string): Promise<void> {
  requireKey(key)
  configure()
  const result = await cloudinary.uploader.destroy(key, { resource_type: 'raw', invalidate: true })
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error(`Cloudinary deletion failed: ${result.result}`)
  }
}

export async function openCloudinaryPdf(key: string) {
  requireKey(key)
  configure()
  const url = cloudinary.url(key, { resource_type: 'raw', type: 'upload', secure: true })
  return new Promise<{ stream: Readable }>((resolve, reject) => {
    const request = https.get(url, (response) => {
      if (response.statusCode === 200) resolve({ stream: response })
      else {
        response.resume()
        reject(new Error(`Cloudinary download failed: ${response.statusCode}`))
      }
    })
    request.on('error', reject)
  })
}
