import { Box, IconButton, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import { ArrowDropDown, ArrowRight, FolderOpenOutlined, FolderOutlined } from '@mui/icons-material'
import type { Folder } from './api'

export function FolderTree({
  folders,
  parent,
  selected,
  expanded,
  toggle,
  navigate,
  depth = 0,
}: {
  folders: Folder[]
  parent: string | null
  selected: string | null
  expanded: Set<string>
  toggle: (id: string) => void
  navigate: (id: string | null) => void
  depth?: number
}) {
  return folders
    .filter((folder) => folder.parentId === parent)
    .map((folder) => (
      <Box key={folder.id}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            pl: 1 + depth * 2,
            mr: 1,
            borderRadius: '0 20px 20px 0',
            bgcolor: selected === folder.id ? 'action.selected' : 'transparent',
          }}
        >
          {folders.some((item) => item.parentId === folder.id) ? (
            <IconButton
              size="small"
              aria-label={`${expanded.has(folder.id) ? 'Collapse' : 'Expand'} ${folder.name}`}
              aria-expanded={expanded.has(folder.id)}
              onClick={() => toggle(folder.id)}
              sx={{ width: 32, height: 32 }}
            >
              {expanded.has(folder.id) ? <ArrowDropDown /> : <ArrowRight />}
            </IconButton>
          ) : (
            <Box sx={{ width: 32 }} />
          )}
          <ListItemButton
            selected={selected === folder.id}
            onClick={() => navigate(folder.id)}
            sx={{
              minWidth: 0,
              borderRadius: '0 20px 20px 0',
              py: 0.5,
              pl: 0.5,
              '&.Mui-selected': { bgcolor: 'transparent' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32 }}>
              {expanded.has(folder.id) ? (
                <FolderOpenOutlined fontSize="small" />
              ) : (
                <FolderOutlined fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText
              primary={folder.name}
              slotProps={{ primary: { noWrap: true, sx: { fontSize: 14 } } }}
            />
          </ListItemButton>
        </Box>
        {expanded.has(folder.id) && (
          <FolderTree
            folders={folders}
            parent={folder.id}
            selected={selected}
            expanded={expanded}
            toggle={toggle}
            navigate={navigate}
            depth={depth + 1}
          />
        )}
      </Box>
    ))
}
