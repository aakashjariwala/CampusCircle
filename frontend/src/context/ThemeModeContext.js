import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'

// Light or dark, saved in localStorage and applied on load (not only when Settings is open).
// The same mode drives the MUI theme and the `dark` class the stylesheet reads.
const ThemeModeContext = createContext({ mode: 'light', setMode: () => {} })

export const useThemeMode = () => useContext(ThemeModeContext)

export const ThemeModeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => (localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'))

  useEffect(() => {
    localStorage.setItem('theme', mode)
    document.body.className = mode
  }, [mode])

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: mode === 'dark' ? '#4cb0f0' : '#0988d0' },
      error: { main: mode === 'dark' ? '#ff7a7a' : '#d92d50' },
      background: mode === 'dark' ? { default: '#0b0f14', paper: '#131a22' } : { default: '#f6f7f9', paper: '#ffffff' },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
    },
  }), [mode])

  return (
    <ThemeModeContext.Provider value={{ mode, setMode }}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeModeContext.Provider>
  )
}
