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
import { FolderRow } from './FolderRow'
import type { Contents, Folder, SearchResults } from '../api'
import { sortFiles, type SortKey } from '../utils/drive'

type Props = {
  ancestors: Folder[]
  contents: Contents | null
  loading: boolean
  error: string
  uploadProgress: number | null
  search: string
  searchResults: SearchResults | null
  onNavigate: (id: string | null) => void
  onRefresh: () => void
  onDismissError: () => void
  onCreate: () => void
  onFolderAction: (event: React.MouseEvent<HTMLElement>, folder: Folder) => void
}

export function DriveContents({
  ancestors,
  contents,
  loading,
  error,
  uploadProgress,
  search,
  searchResults,
  onNavigate,
  onRefresh,
  onDismissError,
  onCreate,
  onFolderAction,
}: Props) {
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [sort, setSort] = useState<SortKey>('date')
  const [typeFilter, setTypeFilter] = useState<'all' | 'folders' | 'pdfs'>('all')
  const term = search.trim().toLocaleLowerCase()
  const displayed = term ? searchResults : contents
  const folders =
    typeFilter === 'pdfs'
      ? []
      : [...(displayed?.folders ?? [])].sort(
          (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
        )
  const files = typeFilter === 'folders' ? [] : sortFiles(displayed?.files ?? [], sort)
  const empty = Boolean(displayed) && folders.length === 0 && files.length === 0
  const filtered = Boolean(term) || typeFilter !== 'all'
  const itemCount = folders.length + files.length

  return (
    <Box
      component="main"
      sx={{ ml: { md: '256px' }, p: { xs: 1, sm: 1.5, md: 2 }, pt: { xs: 1, md: 0 }, minWidth: 0 }}
    >
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: '16px',
          minHeight: 'calc(100vh - 80px)',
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
          {term ? (
            <Typography component="h1" sx={{ fontSize: { xs: 18, sm: 24 } }}>
              Search results
            </Typography>
          ) : (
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
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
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
            <Tooltip title="Refresh">
              <IconButton onClick={onRefresh} aria-label="Refresh">
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FormControl size="small">
              <Select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}
                inputProps={{ 'aria-label': 'Filter item type' }}
                sx={{ minWidth: 110, height: 36, borderRadius: 5, fontSize: 13 }}
              >
                <MenuItem value="all">Type</MenuItem>
                <MenuItem value="folders">Folders</MenuItem>
                <MenuItem value="pdfs">PDFs</MenuItem>
              </Select>
            </FormControl>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ display: { xs: 'none', sm: 'block' } }}
            >
              {displayed && `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            </Typography>
          </Box>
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
            {view === 'list' && displayed && !empty && (
              <section aria-label="Items" style={{ marginTop: 20 }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'minmax(0, 1fr) 42px',
                      md: 'minmax(0, 1fr) 140px 42px',
                      lg: 'minmax(0, 1fr) 150px 170px 110px 42px',
                    },
                    px: 1,
                    py: 1.25,
                    color: 'text.secondary',
                    fontSize: 14,
                    borderBottom: 1,
                    borderColor: 'divider',
                  }}
                >
                  <span>Name</span>
                  <Box component="span" sx={{ display: { xs: 'none', lg: 'block' } }}>
                    Owner
                  </Box>
                  <Box component="span" sx={{ display: { xs: 'none', md: 'block' } }}>
                    Date modified
                  </Box>
                  <Box component="span" sx={{ display: { xs: 'none', lg: 'block' } }}>
                    File size
                  </Box>
                  <span />
                </Box>
                {folders.map((folder) => (
                  <FolderRow
                    key={folder.id}
                    folder={folder}
                    onOpen={onNavigate}
                    onAction={onFolderAction}
                  />
                ))}
                {files.map((file) => (
                  <FileRow key={file.id} file={file} />
                ))}
              </section>
            )}
            {view === 'grid' && folders.length > 0 && (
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
            {view === 'grid' && files.length > 0 && (
              <section aria-label="PDF files">
                <Typography variant="subtitle2" sx={{ mt: 3, mb: 1.25, color: 'text.secondary' }}>
                  Files
                </Typography>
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
              </section>
            )}
            {empty && (
              <Box sx={{ textAlign: 'center', pt: { xs: 7, sm: 9 }, color: 'text.secondary' }}>
                <FolderOpenOutlined sx={{ fontSize: 72, color: 'text.secondary' }} />
                <Typography variant="h6" sx={{ mt: 2, color: 'text.primary' }}>
                  {filtered ? 'No matching items' : 'This folder is empty'}
                </Typography>
                <Typography sx={{ mt: 1 }}>
                  {filtered
                    ? 'Try a different search or filter.'
                    : 'Create a folder or upload a PDF to get started.'}
                </Typography>
                {!filtered && (
                  <Button onClick={onCreate} sx={{ mt: 2 }}>
                    Create folder
                  </Button>
                )}
              </Box>
            )}
            {!displayed && error && (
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
