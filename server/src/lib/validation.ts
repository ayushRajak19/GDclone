import { Types } from 'mongoose'
import { ApiError } from './errors.js'

export function objectId(value: unknown): Types.ObjectId {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value))
    throw new ApiError(400, 'INVALID_ID', 'Invalid ID.')
  return new Types.ObjectId(value)
}

export function folderName(value: unknown): string {
  if (typeof value !== 'string')
    throw new ApiError(
      400,
      'INVALID_FOLDER_NAME',
      'Enter a folder name between 1 and 120 characters.',
    )
  const name = value.trim()
  // Control characters are deliberately rejected from user supplied names.
  // eslint-disable-next-line no-control-regex
  if (!name || name.length > 120 || /[\\/\u0000-\u001f]/.test(name))
    throw new ApiError(
      400,
      'INVALID_FOLDER_NAME',
      'Enter a folder name between 1 and 120 characters without path separators.',
    )
  return name
}

export function fileName(value: string): string {
  return (
    value
      .replace(/^.*[\\/]/, '')
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .slice(0, 255) || 'document.pdf'
  )
}

export function validatePdf(file: Express.Multer.File): void {
  if (
    !file.originalname.toLowerCase().endsWith('.pdf') ||
    file.mimetype !== 'application/pdf' ||
    file.size < 8 ||
    file.buffer.subarray(0, 5).toString() !== '%PDF-'
  ) {
    throw new ApiError(415, 'UNSUPPORTED_FILE_TYPE', 'Select a valid PDF file.')
  }
}
