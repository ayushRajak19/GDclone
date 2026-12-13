import {
  AppBar,
  Box,
  CircularProgress,
  IconButton,
  InputBase,
  Toolbar,
  Typography,
} from '@mui/material'
import {
  Close,
  DarkModeOutlined,
  LightModeOutlined,
  Menu as MenuIcon,
  Search,
} from '@mui/icons-material'
import type { ColorMode } from './theme'

type Props = {
  search: string
  onSearch: (value: string) => void
  onOpenNavigation: () => void
  busy: boolean
  colorMode: ColorMode
  onToggleColorMode: () => void
}

function DriveMark() {
  return (
    <Box
      component="svg"
      viewBox="0 0 64 56"
      aria-hidden="true"
      sx={{ width: 36, height: 32, flex: 'none' }}
    >
      <path fill="#00875a" d="M22 1h20L21 38H1z" />
      <path fill="#ffba00" d="M1 38 11 55h42L43 38z" />
      <path fill="#2684fc" d="M42 1 63 38 53 55 32 18z" />
    </Box>
  )
}

export function DriveHeader({
  search,
  onSearch,
  onOpenNavigation,
  busy,
  colorMode,
  onToggleColorMode,
}: Props) {
  return (
    <AppBar
      position="static"
      elevation={0}
      color="transparent"
      sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}
    >
      <Toolbar sx={{ minHeight: 72, gap: 2, px: { xs: 1.5, md: 3 } }}>
        <IconButton
          onClick={onOpenNavigation}
          sx={{ display: { md: 'none' } }}
          aria-label="Open navigation"
        >
          <MenuIcon />
        </IconButton>
        <Box
          sx={{
            width: { xs: 'auto', md: 232 },
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            flexShrink: 0,
          }}
        >
          <DriveMark />
          <Typography
            component="span"
            sx={{ fontSize: 22, color: 'text.secondary', letterSpacing: '-0.3px' }}
          >
            Drive
          </Typography>
        </Box>
        <Box
          sx={{
            bgcolor: colorMode === 'dark' ? '#282a2c' : '#e9eef6',
            borderRadius: '28px',
            display: 'flex',
            alignItems: 'center',
            width: { xs: '100%', md: 'min(720px, 60vw)' },
            maxWidth: 720,
            minWidth: 0,
            px: 1.5,
            height: 48,
            '&:focus-within': { boxShadow: '0 1px 4px #0002', bgcolor: 'background.paper' },
          }}
        >
          <Search sx={{ color: 'text.secondary', mr: 1 }} aria-hidden="true" />
          <InputBase
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search in this folder"
            inputProps={{ 'aria-label': 'Search in this folder' }}
            sx={{ flex: 1, minWidth: 0, fontSize: 15 }}
          />
          {search && (
            <IconButton size="small" onClick={() => onSearch('')} aria-label="Clear search">
              <Close fontSize="small" />
            </IconButton>
          )}
        </Box>
        <IconButton
          onClick={onToggleColorMode}
          aria-label={colorMode === 'dark' ? 'Use light theme' : 'Use dark theme'}
          sx={{ ml: 'auto' }}
        >
          {colorMode === 'dark' ? <LightModeOutlined /> : <DarkModeOutlined />}
        </IconButton>
        {busy && <CircularProgress size={22} sx={{ ml: 'auto' }} aria-label="Saving" />}
      </Toolbar>
    </AppBar>
  )
}
