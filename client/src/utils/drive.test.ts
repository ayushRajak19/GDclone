import { describe, expect, it } from 'vitest'
import { folderPath, formatBytes, sortFiles } from './drive'

describe('drive presentation utilities', () => {
  it('builds a nested breadcrumb without looping on malformed data', () => {
    const folders = [
      { id: 'a', name: 'Projects', parentId: null },
      { id: 'b', name: 'Design', parentId: 'a' },
    ]
    expect(folderPath(folders, 'b').map((folder) => folder.name)).toEqual(['Projects', 'Design'])
    expect(folderPath(folders, 'missing')).toEqual([])
    expect(folderPath([{ id: 'a', name: 'Broken', parentId: 'a' }], 'a')).toHaveLength(1)
  })

  it('formats byte sizes at unit boundaries', () => {
    expect(formatBytes(24)).toBe('24 B')
    expect(formatBytes(1024)).toBe('1.0 KB')
    expect(formatBytes(1048576)).toBe('1.0 MB')
  })

  it('sorts PDFs by chosen column without mutating the source', () => {
    const files = [
      { id: 'a', originalName: 'z.pdf', sizeBytes: 2, createdAt: '2026-01-01' },
      { id: 'b', originalName: 'a.pdf', sizeBytes: 8, createdAt: '2026-02-01' },
    ]
    expect(sortFiles(files, 'name').map((file) => file.id)).toEqual(['b', 'a'])
    expect(sortFiles(files, 'size').map((file) => file.id)).toEqual(['b', 'a'])
    expect(files[0]?.id).toBe('a')
  })
})
