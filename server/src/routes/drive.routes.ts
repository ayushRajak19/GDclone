import { Router } from 'express'
import multer from 'multer'
import { rateLimit } from 'express-rate-limit'
import {
  contents,
  createFolder,
  deleteFolder,
  listFolders,
  pdfStream,
  renameFolder,
  searchDrive,
  uploadPdf,
} from '../services/drive.service.js'
import { ApiError } from '../lib/errors.js'

export const driveRouter = Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10_000_000, files: 1 },
})
const uploadLimit = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

driveRouter.get('/folders', async (_req, res) => {
  res.json({ data: await listFolders() })
})
driveRouter.get('/contents', async (req, res) => {
  const folderId = req.query.folderId
  if (folderId !== undefined && typeof folderId !== 'string')
    throw new ApiError(400, 'INVALID_ID', 'Invalid ID.')
  res.json({ data: await contents(folderId ?? null) })
})
driveRouter.get('/search', async (req, res) => {
  const query = req.query.q
  if (typeof query !== 'string' || !query.trim() || query.trim().length > 120)
    throw new ApiError(400, 'INVALID_SEARCH', 'Enter a search term up to 120 characters.')
  res.json({ data: await searchDrive(query.trim()) })
})
driveRouter.post('/folders', async (req, res) => {
  if (
    !req.body ||
    !Object.hasOwn(req.body, 'parentId') ||
    (req.body.parentId !== null && typeof req.body.parentId !== 'string')
  )
    throw new ApiError(400, 'INVALID_INPUT', 'parentId is required.')
  const folder = await createFolder(req.body.name, req.body.parentId)
  res.status(201).location(`/api/v1/folders/${folder.id}`).json({ data: folder })
})
driveRouter.patch('/folders/:id', async (req, res) => {
  res.json({ data: await renameFolder(req.params.id, req.body?.name) })
})
driveRouter.delete('/folders/:id', async (req, res) => {
  await deleteFolder(req.params.id)
  res.status(204).send()
})
driveRouter.post('/files', uploadLimit, upload.single('file'), async (req, res) => {
  const folderId = req.body?.folderId
  if (folderId !== undefined && typeof folderId !== 'string')
    throw new ApiError(400, 'INVALID_ID', 'Invalid ID.')
  res.status(201).json({ data: await uploadPdf(req.file, folderId ?? null) })
})

for (const action of ['preview', 'download'] as const) {
  driveRouter.get(`/files/:id/${action}`, async (req, res) => {
    const { file, stream } = await pdfStream(req.params.id)
    res.type('application/pdf')
    res.setHeader('Content-Length', file.sizeBytes)
    res.setHeader(
      'Content-Disposition',
      `${action === 'preview' ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
    )
    stream.on('error', (error) => {
      console.error('PDF stream failed', error)
      res.destroy(error)
    })
    stream.pipe(res)
  })
}
