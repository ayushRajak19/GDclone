import { expect, it } from 'vitest'
import { deletePdf, openPdf } from './local.storage.js'

it('rejects storage keys that could escape the upload directory', async () => {
  await expect(openPdf('../outside.pdf')).rejects.toThrow('Invalid storage key')
  await expect(deletePdf('C:\\outside.pdf')).rejects.toThrow('Invalid storage key')
})
