import { createTheme } from '@mui/material/styles'

export type ColorMode = 'light' | 'dark'

export function createDriveTheme(mode: ColorMode) {
  const dark = mode === 'dark'
  return createTheme({
    palette: {
      mode,
      primary: { main: dark ? '#a8c7fa' : '#0b57d0' },
      error: { main: dark ? '#f2b8b5' : '#b3261e' },
      background: {
        default: dark ? '#131314' : '#f8fafd',
        paper: dark ? '#1e1f20' : '#fff',
      },
      text: {
        primary: dark ? '#e3e3e3' : '#202124',
        secondary: dark ? '#c4c7c5' : '#5f6368',
      },
      divider: dark ? '#444746' : '#dadce0',
    },
    shape: { borderRadius: 12 },
    typography: { fontFamily: 'Roboto, Arial, sans-serif' },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: 'none' } } },
      MuiListItemButton: {
        styleOverrides: {
          root: { '&.Mui-selected': { backgroundColor: dark ? '#004a77' : '#c2e7ff' } },
        },
      },
    },
  })
}
