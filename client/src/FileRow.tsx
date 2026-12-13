import { Box, Button, IconButton, Tooltip, Typography } from '@mui/material'
import { DescriptionOutlined, DownloadOutlined } from '@mui/icons-material'
import { api, type Pdf } from './api'
import { formatBytes, formatDate } from './utils/drive'

export function FileRow({ file }: { file: Pdf }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr) 42px', sm: 'minmax(0, 1fr) 90px 120px 42px' },
        alignItems: 'center',
        px: 2,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, gap: 1, flexWrap: 'wrap' }}>
        <DescriptionOutlined sx={{ color: '#d93025' }} />
        <Button
          href={api.fileUrl(file.id, 'preview')}
          target="_blank"
          rel="noopener"
          sx={{
            textTransform: 'none',
            justifyContent: 'start',
            minWidth: 0,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            color: 'text.primary',
          }}
        >
          {file.originalName}
        </Button>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: { sm: 'none' }, width: '100%', pl: 4 }}
        >
          {formatBytes(file.sizeBytes)} · {formatDate(file.createdAt)}
        </Typography>
      </Box>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ display: { xs: 'none', sm: 'block' } }}
      >
        {formatBytes(file.sizeBytes)}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ display: { xs: 'none', sm: 'block' } }}
      >
        {formatDate(file.createdAt)}
      </Typography>
      <Tooltip title="Download">
        <IconButton
          component="a"
          href={api.fileUrl(file.id, 'download')}
          aria-label={`Download ${file.originalName}`}
        >
          <DownloadOutlined />
        </IconButton>
      </Tooltip>
    </Box>
  )
}
