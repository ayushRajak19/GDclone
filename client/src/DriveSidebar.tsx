import { Add, HomeOutlined } from '@mui/icons-material'
import { Box, Button, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import { FolderTree } from './FolderTree'
import type { Folder } from './api'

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
  return (
    <Box sx={{ pt: 2, pb: 3 }}>
      <Button
        variant="contained"
        startIcon={<Add />}
        disabled={busy}
        onClick={(event) => onNew(event.currentTarget)}
        sx={{
          ml: 2,
          mb: 3,
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: '0 1px 3px #0003',
          borderRadius: 4,
          px: 3,
          py: 1.5,
          '&:hover': { bgcolor: 'action.hover', boxShadow: '0 2px 6px #0002' },
        }}
      >
        New
      </Button>
      <List disablePadding>
        <ListItemButton
          selected={!selected}
          onClick={() => onNavigate(null)}
          sx={{ borderRadius: '0 20px 20px 0', mr: 1, minHeight: 40 }}
        >
          <ListItemIcon sx={{ minWidth: 40 }}>
            <HomeOutlined />
          </ListItemIcon>
          <ListItemText primary="My Drive" />
        </ListItemButton>
        <FolderTree
          folders={folders}
          parent={null}
          selected={selected}
          expanded={expanded}
          toggle={onToggle}
          navigate={onNavigate}
        />
      </List>
    </Box>
  )
}
