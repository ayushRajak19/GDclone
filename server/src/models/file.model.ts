import { model, Schema } from 'mongoose'

const fileSchema = new Schema(
  {
    folderId: { type: Schema.Types.ObjectId, ref: 'Folder', default: null },
    originalName: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    mimeType: { type: String, required: true },
    storageKey: { type: String, required: true, unique: true },
    storageProvider: { type: String, enum: ['local', 'firebase', 'cloudinary'], default: 'local' },
  },
  { timestamps: true },
)

fileSchema.index({ folderId: 1, createdAt: -1, _id: -1 })

export const StoredFile = model('StoredFile', fileSchema)
