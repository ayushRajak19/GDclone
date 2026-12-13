import { model, Schema } from 'mongoose'

const folderSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      validate: {
        validator: (name: string) => !/[\\/]/.test(name),
        message: 'Folder names cannot contain path separators',
      },
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
  },
  { timestamps: true },
)

folderSchema.index({ parentId: 1, name: 1 })

export const Folder = model('Folder', folderSchema)
