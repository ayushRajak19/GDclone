import { createReadStream } from 'node:fs'
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? './uploads')

function location(key: string): string {
  if (!/^[a-f\d-]{36}\.pdf$/.test(key)) throw new Error('Invalid storage key')
  return path.join(uploadDir, key)
}

export async function savePdf(key: string, bytes: Buffer): Promise<void> {
  await mkdir(uploadDir, { recursive: true })
  await writeFile(location(key), bytes, { flag: 'wx' })
}

export async function deletePdf(key: string): Promise<void> {
  await unlink(location(key))
}

export async function openPdf(key: string) {
  const filePath = location(key)
  const details = await stat(filePath)
  return { stream: createReadStream(filePath), size: details.size }
}
