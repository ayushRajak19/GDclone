import { Box, Button, IconButton, Tooltip, Typography } from '@mui/material'
import {
  DescriptionOutlined,
  DownloadOutlined,
  FolderOutlined,
  MoreVert,
} from '@mui/icons-material'
import { api, type Folder, type Pdf } from './api'
import { formatBytes, formatDate } from './utils/drive'

export function FolderCard({
  folder,
  onOpen,
  onAction,
}: {
  folder: Folder
  onOpen: (id: string) => void
  onAction: (event: React.MouseEvent<HTMLElement>, folder: Folder) => void
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        px: 1.5,
        minHeight: 52,
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <FolderOutlined sx={{ color: 'text.secondary', mr: 1.5 }} />
      <Button
        onClick={() => onOpen(folder.id)}
        sx={{
          flex: 1,
          minWidth: 0,
          justifyContent: 'start',
          color: 'text.primary',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
        }}
      >
        {folder.name}
      </Button>
      <IconButton
        size="small"
        aria-label={`Actions for ${folder.name}`}
        onClick={(event) => onAction(event, folder)}
      >
        <MoreVert fontSize="small" />
      </IconButton>
    </Box>
  )
}

export function FileCard({ file }: { file: Pdf }) {
  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
        minWidth: 0,
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box sx={{ height: 120, bgcolor: 'action.hover', display: 'grid', placeItems: 'center' }}>
        <DescriptionOutlined sx={{ fontSize: 48, color: '#d93025' }} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', px: 1, py: 0.5 }}>
        <Button
          href={api.fileUrl(file.id, 'preview')}
          target="_blank"
          rel="noopener"
          sx={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            justifyContent: 'start',
            color: 'text.primary',
          }}
        >
          {file.originalName}
        </Button>
        <Tooltip title="Download">
          <IconButton
            component="a"
            href={api.fileUrl(file.id, 'download')}
            aria-label={`Download ${file.originalName}`}
          >
            <DownloadOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ px: 2, pb: 1, display: 'block' }}>
        {formatBytes(file.sizeBytes)} | {formatDate(file.createdAt)}
      </Typography>
    </Box>
  )
}
