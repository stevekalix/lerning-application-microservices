import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'

type Preference = 'system' | 'dark' | 'light'
const ThemeContext = createContext<{ preference: Preference; dark: boolean; change: (value: Preference) => void }>({
  dark: false, preference: 'system', change: () => undefined,
})
export const useTheme = () => useContext(ThemeContext)
const system = window.matchMedia('(prefers-color-scheme: dark)')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<Preference>(() => document.documentElement.dataset.preference as Preference || 'system')
  const [systemDark, setSystemDark] = useState(system.matches)
  useEffect(() => {
    function sync() {
      setSystemDark(system.matches)
      if (preference === 'system') document.documentElement.dataset.theme = system.matches ? 'dark' : 'light'
    }
    system.addEventListener('change', sync)
    return () => system.removeEventListener('change', sync)
  }, [preference])

  function change(value: Preference) {
    setPreference(value)
    document.documentElement.dataset.theme = value === 'system' ? (system.matches ? 'dark' : 'light') : value
    try { localStorage.setItem('lms_theme', value) } catch { /* Session only */ }
  }
  const dark = preference === 'system' ? systemDark : preference === 'dark'
  return <ThemeContext.Provider value={{ preference, dark, change }}>{children}</ThemeContext.Provider>
}

export function ThemeToggle() {
  const { change, dark } = useTheme()
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`
  return <button type="button" className="icon-button" aria-label={label} title={label}
    onClick={() => change(dark ? 'light' : 'dark')}>{dark ? <Sun /> : <Moon />}</button>
}
