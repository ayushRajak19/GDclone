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
import type { ColorMode } from '../../../shared/theme'

type Props = {
  search: string
  onSearch: (value: string) => void
  onOpenNavigation: () => void
  busy: boolean
  colorMode: ColorMode
  onToggleColorMode: () => void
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
      sx={{ bgcolor: 'background.default' }}
    >
      <Toolbar sx={{ minHeight: '64px !important', gap: { xs: 1, md: 2 }, px: { xs: 1.5, md: 2 } }}>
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
          <Box
            component="img"
            src="/drive-logo.webp"
            alt=""
            sx={{ width: 38, height: 38, objectFit: 'contain', flex: 'none' }}
          />
          <Typography
            component="span"
            sx={{ fontSize: 22, color: 'text.secondary', letterSpacing: '-0.4px' }}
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
            width: { xs: '100%', md: 'min(720px, 58vw)' },
            maxWidth: 720,
            minWidth: 0,
            px: 2,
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
