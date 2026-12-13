import { FolderCard, FileCard } from './DriveItems'
import { useState } from 'react'
import { FolderOpenOutlined, GridViewOutlined, ListOutlined, Refresh } from '@mui/icons-material'
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import { FileRow } from './FileRow'
import type { Contents, Folder } from './api'
import { sortFiles, type SortKey } from './utils/drive'

type Props = {
  folderId: string | null
  ancestors: Folder[]
  contents: Contents | null
  loading: boolean
  error: string
  uploadProgress: number | null
  search: string
  onNavigate: (id: string | null) => void
  onRefresh: () => void
  onDismissError: () => void
  onCreate: () => void
  onFolderAction: (event: React.MouseEvent<HTMLElement>, folder: Folder) => void
}

export function DriveContents({
  folderId,
  ancestors,
  contents,
  loading,
  error,
  uploadProgress,
  search,
  onNavigate,
  onRefresh,
  onDismissError,
  onCreate,
  onFolderAction,
}: Props) {
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [sort, setSort] = useState<SortKey>('date')
  const term = search.trim().toLocaleLowerCase()
  const folders = (contents?.folders ?? [])
    .filter((folder) => folder.name.toLocaleLowerCase().includes(term))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
  const files = sortFiles(
    (contents?.files ?? []).filter((file) => file.originalName.toLocaleLowerCase().includes(term)),
    sort,
  )
  const empty = Boolean(contents) && folders.length === 0 && files.length === 0
  const itemCount = (contents?.folders.length ?? 0) + (contents?.files.length ?? 0)

  return (
    <Box component="main" sx={{ ml: { md: '256px' }, p: { xs: 1, sm: 2, md: 3 }, minWidth: 0 }}>
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 4,
          minHeight: 'calc(100vh - 104px)',
          px: { xs: 2, sm: 3 },
          py: 2.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            justifyContent: 'space-between',
            minWidth: 0,
          }}
        >
          <Breadcrumbs
            aria-label="Folder path"
            sx={{
              minWidth: 0,
              '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' },
              '& .MuiBreadcrumbs-li': { minWidth: 0 },
            }}
          >
            <Button
              color="inherit"
              onClick={() => onNavigate(null)}
              sx={{ fontSize: { xs: 18, sm: 24 }, color: 'text.primary', whiteSpace: 'nowrap' }}
            >
              My Drive
            </Button>
            {ancestors.map((folder) => (
              <Button
                key={folder.id}
                color="inherit"
                onClick={() => onNavigate(folder.id)}
                sx={{
                  fontSize: { xs: 18, sm: 24 },
                  color: 'text.primary',
                  maxWidth: { xs: 130, sm: 260 },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {folder.name}
              </Button>
            ))}
          </Breadcrumbs>
          <Tooltip title="Refresh">
            <IconButton onClick={onRefresh} aria-label="Refresh">
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            my: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {folderId ? 'Folder contents' : 'Files and folders'}
            {contents && ` · ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FormControl size="small">
              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                inputProps={{ 'aria-label': 'Sort files' }}
                sx={{ minWidth: 126, height: 36, borderRadius: 5, fontSize: 13 }}
              >
                <MenuItem value="date">Newest</MenuItem>
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="size">Size</MenuItem>
              </Select>
            </FormControl>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={view}
              onChange={(_event, value: 'list' | 'grid' | null) => {
                if (value) setView(value)
              }}
              aria-label="View layout"
              sx={{ height: 36, '& .MuiToggleButton-root': { px: 1.1 } }}
            >
              <ToggleButton value="list" aria-label="List view">
                <ListOutlined fontSize="small" />
              </ToggleButton>
              <ToggleButton value="grid" aria-label="Grid view">
                <GridViewOutlined fontSize="small" />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
        <Divider />
        {error && (
          <Alert severity="error" sx={{ mt: 2 }} onClose={onDismissError}>
            {error}
          </Alert>
        )}
        {uploadProgress !== null && (
          <Box sx={{ mt: 2 }} role="status">
            <Typography variant="body2">Uploading PDF: {uploadProgress}%</Typography>
            <LinearProgress variant="determinate" value={uploadProgress} sx={{ mt: 1 }} />
          </Box>
        )}
        {loading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 300 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {folders.length > 0 && (
              <section aria-label="Folders">
                <Typography variant="subtitle2" sx={{ mt: 3, mb: 1.25, color: 'text.secondary' }}>
                  Folders
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: 1.5,
                  }}
                >
                  {folders.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      onOpen={onNavigate}
                      onAction={onFolderAction}
                    />
                  ))}
                </Box>
              </section>
            )}
            {files.length > 0 && (
              <section aria-label="PDF files">
                <Typography variant="subtitle2" sx={{ mt: 3, mb: 1.25, color: 'text.secondary' }}>
                  Files
                </Typography>
                {view === 'list' ? (
                  <>
                    <Box
                      sx={{
                        display: { xs: 'none', sm: 'grid' },
                        gridTemplateColumns: 'minmax(0, 1fr) 90px 120px 42px',
                        px: 2,
                        py: 1,
                        color: 'text.secondary',
                        fontSize: 13,
                        borderBottom: 1,
                        borderColor: 'divider',
                      }}
                    >
                      <span>Name</span>
                      <span>Size</span>
                      <span>Uploaded</span>
                      <span />
                    </Box>
                    {files.map((file) => (
                      <FileRow key={file.id} file={file} />
                    ))}
                  </>
                ) : (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                      gap: 1.5,
                    }}
                  >
                    {files.map((file) => (
                      <FileCard key={file.id} file={file} />
                    ))}
                  </Box>
                )}
              </section>
            )}
            {empty && (
              <Box sx={{ textAlign: 'center', pt: { xs: 7, sm: 9 }, color: 'text.secondary' }}>
                <FolderOpenOutlined sx={{ fontSize: 72, color: 'text.secondary' }} />
                <Typography variant="h6" sx={{ mt: 2, color: 'text.primary' }}>
                  {term ? 'No matching items' : 'This folder is empty'}
                </Typography>
                <Typography sx={{ mt: 1 }}>
                  {term
                    ? 'Try a different search in this folder.'
                    : 'Create a folder or upload a PDF to get started.'}
                </Typography>
                {!term && (
                  <Button onClick={onCreate} sx={{ mt: 2 }}>
                    Create folder
                  </Button>
                )}
              </Box>
            )}
            {!contents && error && (
              <Box sx={{ textAlign: 'center', pt: 6 }}>
                <Button onClick={onRefresh}>Try again</Button>
                <Button onClick={() => onNavigate(null)}>My Drive</Button>
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  )
}
