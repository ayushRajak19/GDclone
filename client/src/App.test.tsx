// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  history.replaceState({}, '', '/')
  localStorage.clear()
})

it('switches theme and saves the preference', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async (input: RequestInfo | URL) =>
        new Response(
          JSON.stringify({
            data: String(input).endsWith('/folders')
              ? []
              : { currentFolder: null, folders: [], files: [] },
          }),
        ),
    ),
  )
  render(<App />)
  await screen.findByText('This folder is empty')
  await userEvent.click(screen.getByRole('button', { name: 'Use light theme' }))
  expect(localStorage.getItem('mini-drive-color-mode')).toBe('light')
  expect(screen.getByRole('button', { name: 'Use dark theme' })).toBeTruthy()
})

it('navigates folders and updates breadcrumbs and URL', async () => {
  history.replaceState({}, '', '/')
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    const data = url.endsWith('/folders')
      ? [{ id: '675b00000000000000000001', name: 'Projects', parentId: null }]
      : url.includes('folderId=')
        ? {
            currentFolder: { id: '675b00000000000000000001', name: 'Projects', parentId: null },
            folders: [],
            files: [],
          }
        : {
            currentFolder: null,
            folders: [{ id: '675b00000000000000000001', name: 'Projects', parentId: null }],
            files: [],
          }
    return new Response(JSON.stringify({ data }), {
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  render(<App />)
  const buttons = await screen.findAllByRole('button', { name: 'Projects' })
  expect(buttons).toHaveLength(2)
  await userEvent.click(buttons[1])
  await waitFor(() => expect(location.search).toBe('?folder=675b00000000000000000001'))
  expect(screen.getByRole('navigation', { name: 'Folder path' }).textContent).toContain('Projects')
  expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/folders'))).toHaveLength(1)
})

it('reveals a directly linked nested folder in the sidebar', async () => {
  const parent = { id: '675b00000000000000000001', name: 'Projects', parentId: null }
  const child = { id: '675b00000000000000000002', name: 'Design', parentId: parent.id }
  history.replaceState({}, '', `/?folder=${child.id}`)
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const data = String(input).endsWith('/folders')
        ? [parent, child]
        : { currentFolder: child, folders: [], files: [] }
      return new Response(JSON.stringify({ data }))
    }),
  )
  render(<App />)
  expect((await screen.findAllByRole('button', { name: 'Design' })).length).toBe(2)
  expect(screen.getByRole('navigation', { name: 'Folder path' }).textContent).toContain('Projects')
})

it('creates a folder and shows it without reloading', async () => {
  const folders: { id: string; name: string; parentId: null }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, options?: RequestInit) => {
      const url = String(input)
      if (url.endsWith('/folders') && options?.method === 'POST') {
        const request = JSON.parse(String(options.body)) as { name: string }
        const folder = { id: '675b00000000000000000002', name: request.name, parentId: null }
        folders.push(folder)
        return new Response(JSON.stringify({ data: folder }), { status: 201 })
      }
      const data = url.endsWith('/folders') ? folders : { currentFolder: null, folders, files: [] }
      return new Response(JSON.stringify({ data }))
    }),
  )
  render(<App />)
  await screen.findByText('This folder is empty')
  await userEvent.click(screen.getByRole('button', { name: 'New' }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'New folder' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Folder name' }), 'Projects')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect((await screen.findAllByRole('button', { name: 'Projects' })).length).toBeGreaterThan(0)
})

it('keeps a failed folder form open with its error visible', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, options?: RequestInit) => {
      if (options?.method === 'POST')
        return new Response(
          JSON.stringify({ error: { message: 'Folder could not be created.' } }),
          { status: 503 },
        )
      const data = String(input).endsWith('/folders')
        ? []
        : { currentFolder: null, folders: [], files: [] }
      return new Response(JSON.stringify({ data }))
    }),
  )
  render(<App />)
  await screen.findByText('This folder is empty')
  await userEvent.click(screen.getByRole('button', { name: 'New' }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'New folder' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Folder name' }), 'Projects')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('Folder could not be created.')).toBeTruthy()
  expect(screen.getByRole('dialog')).toBeTruthy()
})

it('searches only the selected folder contents', async () => {
  const folders = [
    { id: 'a', name: 'Projects', parentId: null },
    { id: 'b', name: 'Reports', parentId: null },
  ]
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async (input: RequestInfo | URL) =>
        new Response(
          JSON.stringify({
            data: String(input).endsWith('/folders')
              ? folders
              : { currentFolder: null, folders, files: [] },
          }),
        ),
    ),
  )
  render(<App />)
  const region = await screen.findByRole('region', { name: 'Folders' })
  expect(within(region).getByRole('button', { name: 'Projects' })).toBeTruthy()
  await userEvent.type(screen.getByRole('textbox', { name: 'Search in this folder' }), 'rep')
  expect(within(region).queryByRole('button', { name: 'Projects' })).toBeNull()
  expect(within(region).getByRole('button', { name: 'Reports' })).toBeTruthy()
})

it('rejects a disguised non-PDF before uploading', async () => {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL) =>
      new Response(
        JSON.stringify({
          data: String(input).endsWith('/folders')
            ? []
            : { currentFolder: null, folders: [], files: [] },
        }),
      ),
  )
  vi.stubGlobal('fetch', fetchMock)
  const { container } = render(<App />)
  await screen.findByText('This folder is empty')
  const input = container.querySelector('input[type="file"]')
  if (!(input instanceof HTMLInputElement)) throw new Error('Upload input missing')
  await userEvent
    .setup({ applyAccept: false })
    .upload(input, new File(['not pdf'], 'fake.pdf', { type: 'text/plain' }))
  expect(await screen.findByText('Select a PDF file.')).toBeTruthy()
  expect(fetchMock.mock.calls).toHaveLength(2)
})

it('renames and deletes a folder through its action menu', async () => {
  let folder = { id: '675b00000000000000000001', name: 'Projects', parentId: null }
  let deleted = false
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, options?: RequestInit) => {
      const url = String(input)
      if (options?.method === 'PATCH') {
        folder = { ...folder, name: (JSON.parse(String(options.body)) as { name: string }).name }
        return new Response(JSON.stringify({ data: folder }))
      }
      if (options?.method === 'DELETE') {
        deleted = true
        return new Response(null, { status: 204 })
      }
      const folders = deleted ? [] : [folder]
      const data = url.endsWith('/folders') ? folders : { currentFolder: null, folders, files: [] }
      return new Response(JSON.stringify({ data }))
    }),
  )
  render(<App />)
  await screen.findByRole('button', { name: 'Actions for Projects' })
  await userEvent.click(screen.getByRole('button', { name: 'Actions for Projects' }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }))
  await userEvent.clear(screen.getByRole('textbox', { name: 'Folder name' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Folder name' }), 'Archive')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  await screen.findByRole('button', { name: 'Actions for Archive' })
  await userEvent.click(screen.getByRole('button', { name: 'Actions for Archive' }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
  expect(screen.getByText(/all nested folders and PDFs will be permanently deleted/)).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
  expect(await screen.findByText('This folder is empty')).toBeTruthy()
})

it('uploads a valid PDF and displays its metadata', async () => {
  const pdf = {
    id: '675b00000000000000000003',
    originalName: 'report.pdf',
    sizeBytes: 13,
    createdAt: '2026-12-13T10:00:00.000Z',
  }
  let uploaded = false
  let finishUpload: (() => void) | undefined
  class FakeXHR {
    upload = { onprogress: null as ((event: ProgressEvent) => void) | null }
    onerror: (() => void) | null = null
    onload: (() => void) | null = null
    status = 201
    responseText = JSON.stringify({ data: pdf })
    open() {}
    send() {
      this.upload.onprogress?.({ lengthComputable: true, loaded: 13, total: 13 } as ProgressEvent)
      finishUpload = () => {
        uploaded = true
        this.onload?.()
      }
    }
  }
  vi.stubGlobal('XMLHttpRequest', FakeXHR)
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async (input: RequestInfo | URL) =>
        new Response(
          JSON.stringify({
            data: String(input).endsWith('/folders')
              ? []
              : { currentFolder: null, folders: [], files: uploaded ? [pdf] : [] },
          }),
        ),
    ),
  )
  const { container } = render(<App />)
  await screen.findByText('This folder is empty')
  const input = container.querySelector('input[type="file"]')
  if (!(input instanceof HTMLInputElement)) throw new Error('Upload input missing')
  await userEvent.upload(
    input,
    new File(['%PDF-1.4\n%%EOF'], 'report.pdf', { type: 'application/pdf' }),
  )
  expect(await screen.findByText('Uploading PDF: 100%')).toBeTruthy()
  if (!finishUpload) throw new Error('Upload did not start')
  finishUpload()
  expect(await screen.findByRole('link', { name: 'report.pdf' })).toBeTruthy()
})
