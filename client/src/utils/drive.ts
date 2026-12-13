import type { Folder, Pdf } from '../api'

export const MAX_PDF_BYTES = 10_000_000

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function folderPath(folders: Folder[], id: string | null): Folder[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]))
  const path: Folder[] = []
  const visited = new Set<string>()
  let cursor = id
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor)
    const folder = byId.get(cursor)
    if (!folder) break
    path.unshift(folder)
    cursor = folder.parentId
  }
  return path
}

export function validateUpload(file: File): string | null {
  if (!file.name.toLowerCase().endsWith('.pdf') || file.type !== 'application/pdf')
    return 'Select a PDF file.'
  if (file.size === 0) return 'The PDF is empty.'
  if (file.size > MAX_PDF_BYTES) return 'PDF must be 10 MB or smaller.'
  return null
}

export type SortKey = 'name' | 'date' | 'size'

export function sortFiles(files: Pdf[], key: SortKey): Pdf[] {
  return [...files].sort((a, b) => {
    if (key === 'name')
      return a.originalName.localeCompare(b.originalName) || a.id.localeCompare(b.id)
    if (key === 'size') return b.sizeBytes - a.sizeBytes || a.id.localeCompare(b.id)
    return b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id)
  })
}
