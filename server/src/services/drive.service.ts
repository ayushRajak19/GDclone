import { randomUUID } from 'node:crypto'
import { Folder } from '../models/folder.model.js'
import { StoredFile } from '../models/file.model.js'
import { ApiError } from '../lib/errors.js'
import { fileName, folderName, objectId, validatePdf } from '../lib/validation.js'
import { activeStorageProvider, deletePdf, openPdf, savePdf } from '../storage/storage.js'

const publicFolder = (folder: {
  _id: unknown
  name: string
  parentId?: unknown
  createdAt?: Date
  updatedAt?: Date
}) => ({
  id: String(folder._id),
  name: folder.name,
  parentId: folder.parentId ? String(folder.parentId) : null,
  createdAt: folder.createdAt,
  updatedAt: folder.updatedAt,
})
const publicFile = (file: {
  _id: unknown
  folderId?: unknown
  originalName: string
  sizeBytes: number
  mimeType: string
  createdAt?: Date
}) => ({
  id: String(file._id),
  folderId: file.folderId ? String(file.folderId) : null,
  originalName: file.originalName,
  sizeBytes: file.sizeBytes,
  mimeType: file.mimeType,
  createdAt: file.createdAt,
})

async function requireFolder(id: unknown) {
  const folder = await Folder.findById(objectId(id)).lean()
  if (!folder) throw new ApiError(404, 'FOLDER_NOT_FOUND', 'Folder not found.')
  return folder
}

export async function listFolders() {
  const folders = await Folder.find().select('name parentId').sort({ name: 1, _id: 1 }).lean()
  return folders.map(publicFolder)
}

export async function searchDrive(query: string) {
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  const [folders, files] = await Promise.all([
    Folder.find({ name: pattern }).sort({ name: 1, _id: 1 }).lean(),
    StoredFile.find({ originalName: pattern }).sort({ createdAt: -1, _id: -1 }).lean(),
  ])
  return { folders: folders.map(publicFolder), files: files.map(publicFile) }
}

export async function contents(folderId: unknown) {
  const currentFolder = folderId == null ? null : await requireFolder(folderId)
  const parentId = currentFolder?._id ?? null
  const [folders, files] = await Promise.all([
    Folder.find({ parentId }).sort({ name: 1, _id: 1 }).lean(),
    StoredFile.find({ folderId: parentId }).sort({ createdAt: -1, _id: -1 }).lean(),
  ])
  return {
    currentFolder: currentFolder && publicFolder(currentFolder),
    folders: folders.map(publicFolder),
    files: files.map(publicFile),
  }
}

export async function createFolder(name: unknown, parentId: unknown) {
  if (parentId !== null) await requireFolder(parentId)
  const folder = await Folder.create({
    name: folderName(name),
    parentId: parentId === null ? null : objectId(parentId),
  })
  return publicFolder(folder)
}

export async function renameFolder(id: unknown, name: unknown) {
  const folder = await Folder.findByIdAndUpdate(
    objectId(id),
    { name: folderName(name) },
    { returnDocument: 'after', runValidators: true },
  )
  if (!folder) throw new ApiError(404, 'FOLDER_NOT_FOUND', 'Folder not found.')
  return publicFolder(folder)
}

export async function deleteFolder(id: unknown) {
  const root = await requireFolder(id)
  const ids = [root._id]
  for (let cursor = 0; cursor < ids.length;) {
    const batch = ids.slice(cursor)
    cursor = ids.length
    const children = await Folder.find({ parentId: { $in: batch } })
      .select('_id')
      .lean()
    ids.push(...children.map((child) => child._id))
  }
  const files = await StoredFile.find({ folderId: { $in: ids } })
    .select('storageKey storageProvider')
    .lean()
  await StoredFile.deleteMany({ folderId: { $in: ids } })
  await Folder.deleteMany({ _id: { $in: ids } })
  const cleanup = await Promise.allSettled(
    files.map((file) => deletePdf(file.storageProvider ?? 'local', file.storageKey)),
  )
  cleanup.forEach((result, index) => {
    if (result.status === 'rejected' && (result.reason as NodeJS.ErrnoException).code !== 'ENOENT')
      console.error('Storage cleanup failed', {
        key: files[index]?.storageKey,
        error: result.reason,
      })
  })
}

export async function uploadPdf(file: Express.Multer.File | undefined, folderId: unknown) {
  if (!file) throw new ApiError(400, 'FILE_REQUIRED', 'Choose a PDF file.')
  validatePdf(file)
  if (folderId != null) await requireFolder(folderId)
  const destinationId = folderId == null ? null : objectId(folderId)
  const storageKey = `${randomUUID()}.pdf`
  const storageProvider = activeStorageProvider()
  await savePdf(storageProvider, storageKey, file.buffer)
  try {
    const stored = await StoredFile.create({
      folderId: destinationId,
      originalName: fileName(file.originalname),
      sizeBytes: file.size,
      mimeType: 'application/pdf',
      storageKey,
      storageProvider,
    })
    return publicFile(stored)
  } catch (error) {
    try {
      await deletePdf(storageProvider, storageKey)
    } catch (cleanupError) {
      console.error('Upload cleanup failed', { storageKey, error: cleanupError })
    }
    throw error
  }
}

export async function pdfStream(id: unknown) {
  const file = await StoredFile.findById(objectId(id)).lean()
  if (!file) throw new ApiError(404, 'FILE_NOT_FOUND', 'File not found.')
  try {
    const { stream } = await openPdf(file.storageProvider ?? 'local', file.storageKey)
    return { file: publicFile(file), stream }
  } catch (error) {
    console.error('Stored PDF unavailable', {
      fileId: String(file._id),
      storageKey: file.storageKey,
      error,
    })
    throw new ApiError(503, 'FILE_UNAVAILABLE', 'The PDF is temporarily unavailable.')
  }
}
