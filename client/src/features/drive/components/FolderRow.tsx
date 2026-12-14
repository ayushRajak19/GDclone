import { Box, Button, IconButton, Typography } from '@mui/material'
import { FolderOutlined, MoreVert } from '@mui/icons-material'
import type { Folder } from '../api'
import { formatDate } from '../utils/drive'

export function FolderRow({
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
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr) 42px',
          md: 'minmax(0, 1fr) 140px 42px',
          lg: 'minmax(0, 1fr) 150px 170px 110px 42px',
        },
        alignItems: 'center',
        minHeight: 48,
        px: 1,
        borderBottom: 1,
        borderColor: 'divider',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, gap: 1.5 }}>
        <FolderOutlined sx={{ color: 'text.secondary', flexShrink: 0 }} fontSize="small" />
        <Button
          onClick={() => onOpen(folder.id)}
          sx={{
            minWidth: 0,
            color: 'text.primary',
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            justifyContent: 'start',
            px: 0,
          }}
        >
          {folder.name}
        </Button>
      </Box>
      <Typography variant="body2" sx={{ display: { xs: 'none', lg: 'block' } }}>
        me
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ display: { xs: 'none', md: 'block' } }}
      >
        {folder.updatedAt ? formatDate(folder.updatedAt) : ''}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ display: { xs: 'none', lg: 'block' } }}
      >
        —
      </Typography>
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
