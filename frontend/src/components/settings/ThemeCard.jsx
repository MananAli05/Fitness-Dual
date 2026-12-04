import { useState } from 'react'
import { applyTheme, getTheme } from '../../utils/theme.js'
import SettingsSection from './SettingsSection.jsx'

const OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
]

export default function ThemeCard() {
  const [theme, setTheme] = useState(getTheme)

  const choose = (value) => {
    applyTheme(value)
    setTheme(value)
  }

  return (
    <SettingsSection
      title="Appearance"
      description="Choose a dark or light look for PHAZE on this device."
      delay={0.04}
    >
      <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => choose(option.value)}
            aria-pressed={theme === option.value}
            className={`h-10 rounded-full px-6 text-sm font-semibold transition ${
              theme === option.value ? 'bg-volt text-ink' : 'text-mute hover:text-paper'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </SettingsSection>
  )
}
