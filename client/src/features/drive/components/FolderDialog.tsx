import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material'
import type { Folder } from '../api'

export type FolderDialogMode = 'create' | 'rename' | 'delete' | null

type Props = {
  mode: FolderDialogMode
  target: Folder | null
  name: string
  error: string
  busy: boolean
  onNameChange: (name: string) => void
  onClose: () => void
  onSubmit: () => void
}

export function FolderDialog({
  mode,
  target,
  name,
  error,
  busy,
  onNameChange,
  onClose,
  onSubmit,
}: Props) {
  const invalidName = !name.trim() || /[\\/]/.test(name)

  return (
    <Dialog open={mode !== null} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        {mode === 'create' ? 'New folder' : mode === 'rename' ? 'Rename folder' : 'Delete folder?'}
      </DialogTitle>
      <DialogContent>
        {mode === 'delete' ? (
          <DialogContentText>
            "{target?.name}" and all nested folders and PDFs will be permanently deleted.
          </DialogContentText>
        ) : (
          <TextField
            autoFocus
            fullWidth
            label="Folder name"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            error={Boolean(error) || (name.length > 0 && invalidName)}
            helperText={
              error ||
              (name.length > 0 && invalidName
                ? 'Use a name without slashes.'
                : 'Up to 120 characters.')
            }
            sx={{ mt: 1 }}
            slotProps={{ htmlInput: { maxLength: 120 } }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !invalidName && !busy) onSubmit()
            }}
          />
        )}
        {mode === 'delete' && error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button
          disabled={busy || (mode !== 'delete' && invalidName)}
          color={mode === 'delete' ? 'error' : 'primary'}
          onClick={onSubmit}
        >
          {busy ? <CircularProgress size={20} /> : mode === 'delete' ? 'Delete' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
