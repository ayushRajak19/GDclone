import { useState } from 'react'
import { Box, Button, IconButton, Menu, MenuItem, Typography } from '@mui/material'
import { MoreVert } from '@mui/icons-material'
import { api, type Pdf } from '../api'
import { formatBytes, formatDate } from '../utils/drive'
import { PdfIcon } from './PdfIcon'

export function FileRow({ file }: { file: Pdf }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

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
        <PdfIcon size={22} />
        <Button
          href={api.fileUrl(file.id, 'preview')}
          target="_blank"
          rel="noopener"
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
          {file.originalName}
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
        {formatDate(file.createdAt)}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ display: { xs: 'none', lg: 'block' } }}
      >
        {formatBytes(file.sizeBytes)}
      </Typography>
      <IconButton
        size="small"
        aria-label={`Actions for ${file.originalName}`}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <MoreVert fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem
          component="a"
          href={api.fileUrl(file.id, 'preview')}
          target="_blank"
          rel="noopener"
          onClick={() => setAnchor(null)}
        >
          Preview
        </MenuItem>
        <MenuItem
          component="a"
          href={api.fileUrl(file.id, 'download')}
          onClick={() => setAnchor(null)}
        >
          Download
        </MenuItem>
      </Menu>
    </Box>
  )
}
