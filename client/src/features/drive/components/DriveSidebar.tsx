import { useState } from 'react'
import { Add, ArrowDropDown, ArrowRight, FolderOutlined } from '@mui/icons-material'
import {
  Box,
  Button,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { FolderTree } from './FolderTree'
import type { Folder } from '../api'

type Props = {
  folders: Folder[]
  selected: string | null
  expanded: Set<string>
  busy: boolean
  onNew: (anchor: HTMLElement) => void
  onToggle: (id: string) => void
  onNavigate: (id: string | null) => void
}

export function DriveSidebar({
  folders,
  selected,
  expanded,
  busy,
  onNew,
  onToggle,
  onNavigate,
}: Props) {
  const [rootExpanded, setRootExpanded] = useState(true)
  return (
    <Box component="nav" aria-label="Drive folders" sx={{ pt: 1.5, pb: 3 }}>
      <Button
        variant="contained"
        startIcon={<Add />}
        disabled={busy}
        onClick={(event) => onNew(event.currentTarget)}
        sx={{
          ml: 2,
          mb: 2.5,
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#303030' : '#fff'),
          color: 'text.primary',
          boxShadow: '0 1px 3px #0002',
          borderRadius: '16px',
          minWidth: 100,
          minHeight: 56,
          px: 2,
          '&:hover': {
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#3b3b3b' : '#fff'),
            boxShadow: '0 2px 6px #0002',
          },
        }}
      >
        New
      </Button>
      <List disablePadding>
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
          <IconButton
            size="small"
            aria-label={rootExpanded ? 'Collapse My Drive' : 'Expand My Drive'}
            aria-expanded={rootExpanded}
            onClick={() => setRootExpanded((value) => !value)}
            sx={{ width: 32, height: 40, ml: 1 }}
          >
            {rootExpanded ? <ArrowDropDown /> : <ArrowRight />}
          </IconButton>
          <ListItemButton
            selected={!selected}
            onClick={() => onNavigate(null)}
            sx={{ borderRadius: '20px', minHeight: 40, py: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <FolderOutlined fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="My Drive" slotProps={{ primary: { sx: { fontSize: 14 } } }} />
          </ListItemButton>
        </Box>
        {rootExpanded && (
          <Box sx={{ pl: 1 }}>
            <FolderTree
              folders={folders}
              parent={null}
              selected={selected}
              expanded={expanded}
              toggle={onToggle}
              navigate={onNavigate}
            />
          </Box>
        )}
      </List>
    </Box>
  )
}
