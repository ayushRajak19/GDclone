export type Folder = {
  id: string
  name: string
  parentId: string | null
  updatedAt?: string
}
export type Pdf = { id: string; originalName: string; sizeBytes: number; createdAt: string }
export type Contents = { currentFolder: Folder | null; folders: Folder[]; files: Pdf[] }
export type SearchResults = Pick<Contents, 'folders' | 'files'>
const base = '/api/v1'
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(base + path, options)
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    const message =
      body &&
      typeof body === 'object' &&
      'error' in body &&
      body.error &&
      typeof body.error === 'object' &&
      'message' in body.error
        ? String(body.error.message)
        : `Request failed (${response.status})`
    throw new Error(message)
  }
  if (response.status === 204) return undefined as T
  return ((await response.json()) as { data: T }).data
}
const json = (method: string, body: object): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
export const api = {
  folders: () => request<Folder[]>('/folders'),
  contents: (id: string | null) => request<Contents>(`/contents${id ? `?folderId=${id}` : ''}`),
  search: (query: string) => request<SearchResults>(`/search?q=${encodeURIComponent(query)}`),
  create: (name: string, parentId: string | null) =>
    request<Folder>('/folders', json('POST', { name, parentId })),
  rename: (id: string, name: string) => request<Folder>(`/folders/${id}`, json('PATCH', { name })),
  remove: (id: string) => request<void>(`/folders/${id}`, { method: 'DELETE' }),
  upload: (file: File, folderId: string | null, onProgress: (percent: number) => void) =>
    new Promise<Pdf>((resolve, reject) => {
      const data = new FormData()
      data.append('file', file)
      if (folderId) data.append('folderId', folderId)
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${base}/files`)
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded * 100) / event.total))
      }
      xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'))
      xhr.onload = () => {
        let body: { data?: Pdf; error?: { message?: string } }
        try {
          body = JSON.parse(xhr.responseText) as typeof body
        } catch {
          reject(new Error('The server returned an invalid response.'))
          return
        }
        if (xhr.status >= 200 && xhr.status < 300 && body.data) resolve(body.data)
        else reject(new Error(body.error?.message ?? `Upload failed (${xhr.status}).`))
      }
      xhr.send(data)
    }),
  fileUrl: (id: string, action: 'preview' | 'download') => `${base}/files/${id}/${action}`,
}
