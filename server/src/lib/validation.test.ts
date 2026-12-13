import { describe, expect, it } from 'vitest'
import { fileName, folderName, objectId, validatePdf } from './validation.js'

describe('request validation', () => {
  it('trims folder names and rejects invalid characters', () => {
    expect(folderName('  Projects  ')).toBe('Projects')
    expect(() => folderName(' ')).toThrow()
    expect(() => folderName('a/b')).toThrow()
    expect(() => folderName('a'.repeat(121))).toThrow()
  })
  it('requires a canonical MongoDB id', () => {
    expect(String(objectId('675b00000000000000000001'))).toBe('675b00000000000000000001')
    expect(() => objectId('bad')).toThrow()
  })
  it('sanitizes stored display names', () => {
    expect(fileName('../secret.pdf')).toBe('secret.pdf')
    expect(fileName('C:\\temp\\report.pdf')).toBe('report.pdf')
  })
  it('rejects spoofed PDF uploads', () => {
    const file = {
      originalname: 'fake.pdf',
      mimetype: 'application/pdf',
      size: 12,
      buffer: Buffer.from('not a pdf!!!'),
    } as Express.Multer.File
    expect(() => validatePdf(file)).toThrow()
    file.buffer = Buffer.from('%PDF-1.4\n')
    expect(() => validatePdf(file)).not.toThrow()
  })
})
