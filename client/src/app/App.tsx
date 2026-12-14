import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Alert,
  Box,
  CssBaseline,
  Drawer,
  Menu,
  MenuItem,
  Snackbar,
  ThemeProvider,
} from '@mui/material'
import { CloudUploadOutlined, FolderOutlined } from '@mui/icons-material'
import { api, type Contents, type Folder, type SearchResults } from '../features/drive/api'
import { DriveHeader } from '../features/drive/components/DriveHeader'
import { DriveSidebar } from '../features/drive/components/DriveSidebar'
import { DriveContents } from '../features/drive/components/DriveContents'
import { FolderDialog, type FolderDialogMode } from '../features/drive/components/FolderDialog'
import { folderPath, validateUpload } from '../features/drive/utils/drive'
import { BrowserRouter, useSearchParams } from 'react-router'
import { createDriveTheme, type ColorMode } from '../shared/theme'

function DriveApp({
  colorMode,
  onToggleColorMode,
}: {
  colorMode: ColorMode
  onToggleColorMode: () => void
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const folderId = searchParams.get('folder')
  const [folders, setFolders] = useState<Folder[]>([])
  const [contents, setContents] = useState<Contents | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [searchVersion, setSearchVersion] = useState(0)
  const [newAnchor, setNewAnchor] = useState<HTMLElement | null>(null)
  const [actionAnchor, setActionAnchor] = useState<HTMLElement | null>(null)
  const [target, setTarget] = useState<Folder | null>(null)
  const [dialog, setDialog] = useState<FolderDialogMode>(null)
  const [name, setName] = useState('')
  const uploadInput = useRef<HTMLInputElement>(null)
  const requestId = useRef(0)
  const folderCache = useRef<Folder[] | null>(null)
  const busyRef = useRef(false)
  const searchTerm = search.trim()

  const navigate = useCallback(
    (id: string | null) => {
      if (id === folderId) {
        setSearch('')
        setMobileOpen(false)
        return
      }
      setSearchParams(id ? { folder: id } : {})
      setLoading(true)
      setSearch('')
      setMobileOpen(false)
    },
    [folderId, setSearchParams],
  )

  const refresh = useCallback(async (id: string | null, reloadTree = false) => {
    const token = ++requestId.current
    try {
      const [tree, data] = await Promise.all([
        reloadTree || folderCache.current === null
          ? api.folders()
          : Promise.resolve(folderCache.current),
        api.contents(id),
      ])
      if (token !== requestId.current) return
      folderCache.current = tree
      setFolders(tree)
      setContents(data)
      setError('')
      const ancestors = folderPath(tree, id)
        .slice(0, -1)
        .map((folder) => folder.id)
      if (ancestors.length) setExpanded((previous) => new Set([...previous, ...ancestors]))
    } catch (cause) {
      if (token === requestId.current) {
        setContents(null)
        setError(cause instanceof Error ? cause.message : 'Could not load Drive.')
      }
    } finally {
      if (token === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => refresh(folderId))
  }, [folderId, refresh])

  useEffect(() => {
    if (!searchTerm) return
    if (searchTerm.length > 120) return
    let active = true
    const timer = window.setTimeout(() => {
      void api
        .search(searchTerm)
        .then((results) => {
          if (active) setSearchResults(results)
        })
        .catch((cause: unknown) => {
          if (active) setSearchError(cause instanceof Error ? cause.message : 'Search failed.')
        })
        .finally(() => {
          if (active) setSearchLoading(false)
        })
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, searchTerm, searchVersion])

  const updateSearch = (value: string) => {
    setSearch(value)
    setSearchResults(null)
    setSearchError(value.trim().length > 120 ? 'Search terms must be 120 characters or less.' : '')
    setSearchLoading(Boolean(value.trim()) && value.trim().length <= 120)
  }

  const run = async (
    task: () => Promise<unknown>,
    message: string,
    destination?: () => string | null | undefined,
  ) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setDialogError('')
    try {
      await task()
      const nextFolder = destination?.()
      await refresh(nextFolder === undefined ? folderId : nextFolder, true)
      if (searchTerm) {
        setSearchResults(null)
        setSearchLoading(true)
        setSearchVersion((version) => version + 1)
      }
      if (nextFolder !== undefined) navigate(nextFolder)
      setNotice(message)
      setDialog(null)
      setName('')
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Operation failed.'
      if (dialog) setDialogError(message)
      else setError(message)
    } finally {
      busyRef.current = false
      setBusy(false)
      setUploadProgress(null)
    }
  }

  const ancestors = folderPath(folders, folderId)
  const closeDialog = () => {
    setDialog(null)
    setDialogError('')
  }
  const submitDialog = () => {
    if (dialog === 'create') void run(() => api.create(name, folderId), 'Folder created')
    if (dialog === 'rename' && target) void run(() => api.rename(target.id, name), 'Folder renamed')
    if (dialog === 'delete' && target)
      void run(
        () => api.remove(target.id),
        'Folder deleted',
        () =>
          folderId === target.id || ancestors.some((folder) => folder.id === target.id)
            ? target.parentId
            : undefined,
      )
  }
  const sidebar = (
    <DriveSidebar
      folders={folders}
      selected={folderId}
      expanded={expanded}
      busy={busy}
      onNew={setNewAnchor}
      onToggle={(id) =>
        setExpanded((previous) => {
          const next = new Set(previous)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }
      onNavigate={navigate}
    />
  )

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <DriveHeader
        search={search}
        onSearch={updateSearch}
        onOpenNavigation={() => setMobileOpen(true)}
        busy={busy}
        colorMode={colorMode}
        onToggleColorMode={onToggleColorMode}
      />
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: 256,
          '& .MuiDrawer-paper': { width: 256, top: 64, bgcolor: 'background.default', border: 0 },
        }}
      >
        {sidebar}
      </Drawer>
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { md: 'none' }, '& .MuiDrawer-paper': { width: 256 } }}
      >
        {sidebar}
      </Drawer>
      <DriveContents
        ancestors={ancestors}
        contents={contents}
        loading={
          searchTerm
            ? searchLoading
            : loading || (contents !== null && (contents.currentFolder?.id ?? null) !== folderId)
        }
        error={searchTerm ? searchError : error}
        uploadProgress={uploadProgress}
        search={search}
        searchResults={searchResults}
        onNavigate={navigate}
        onRefresh={() => {
          if (searchTerm) {
            setSearchLoading(true)
            setSearchResults(null)
            setSearchVersion((version) => version + 1)
            return
          }
          setLoading(true)
          void refresh(folderId, true)
        }}
        onDismissError={() => (searchTerm ? setSearchError('') : setError(''))}
        onCreate={() => {
          setName('')
          setDialog('create')
        }}
        onFolderAction={(event, folder) => {
          setTarget(folder)
          setActionAnchor(event.currentTarget)
        }}
      />

      <Menu anchorEl={newAnchor} open={Boolean(newAnchor)} onClose={() => setNewAnchor(null)}>
        <MenuItem
          onClick={() => {
            setNewAnchor(null)
            setName('')
            setDialog('create')
          }}
        >
          <FolderOutlined sx={{ mr: 2 }} />
          New folder
        </MenuItem>
        <MenuItem
          onClick={() => {
            setNewAnchor(null)
            uploadInput.current?.click()
          }}
        >
          <CloudUploadOutlined sx={{ mr: 2 }} />
          File upload
        </MenuItem>
      </Menu>
      <input
        ref={uploadInput}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          const validationError = validateUpload(file)
          if (validationError) {
            setError(validationError)
            return
          }
          setUploadProgress(0)
          void run(() => api.upload(file, folderId, setUploadProgress), 'PDF uploaded')
        }}
      />
      <Menu
        anchorEl={actionAnchor}
        open={Boolean(actionAnchor)}
        onClose={() => setActionAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            setActionAnchor(null)
            setName(target?.name ?? '')
            setDialog('rename')
          }}
        >
          Rename
        </MenuItem>
        <MenuItem
          onClick={() => {
            setActionAnchor(null)
            setDialog('delete')
          }}
        >
          Delete
        </MenuItem>
      </Menu>
      <FolderDialog
        mode={dialog}
        target={target}
        name={name}
        error={dialogError}
        busy={busy}
        onNameChange={(value) => {
          setName(value)
          setDialogError('')
        }}
        onClose={closeDialog}
        onSubmit={submitDialog}
      />
      <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice('')}>
        <Alert severity="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default function App() {
  const [colorMode, setColorMode] = useState<ColorMode>(() =>
    localStorage.getItem('mini-drive-color-mode') === 'light' ? 'light' : 'dark',
  )
  const toggleColorMode = () => {
    setColorMode((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      localStorage.setItem('mini-drive-color-mode', next)
      return next
    })
  }
  return (
    <ThemeProvider theme={createDriveTheme(colorMode)}>
      <CssBaseline />
      <BrowserRouter>
        <DriveApp colorMode={colorMode} onToggleColorMode={toggleColorMode} />
      </BrowserRouter>
    </ThemeProvider>
  )
}
