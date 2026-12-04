import { useEffect, useState } from 'react'

const KEY = 'phaze-theme'
const EVENT = 'phaze-theme-change'
const COLORS = { dark: '#0b0d0f', light: '#f3f4f1' }

export function getTheme() {
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function applyTheme(theme) {
  document.documentElement.classList.toggle('light', theme === 'light')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme])
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Storage can be blocked in private mode; the theme still applies for this visit.
  }
  window.dispatchEvent(new Event(EVENT))
}

// Keeps every theme switch on screen in sync.
export function useTheme() {
  const [theme, setTheme] = useState(getTheme)

  useEffect(() => {
    const update = () => setTheme(getTheme())
    window.addEventListener(EVENT, update)
    return () => window.removeEventListener(EVENT, update)
  }, [])

  return [theme, applyTheme]
}
