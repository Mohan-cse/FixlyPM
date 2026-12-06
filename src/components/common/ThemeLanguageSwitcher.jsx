import { Sun, Moon, Languages } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'

export function ThemeLanguageSwitcher({ darkSurface = false }) {
  const { theme, toggleTheme, language, toggleLanguage } = usePreferences()

  const baseClass = darkSurface
    ? 'border-navy-700 bg-navy-800 text-slate-200 hover:bg-navy-700'
    : 'border-slate-200 bg-white text-navy-800 hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-800 dark:text-slate-200 dark:hover:bg-navy-700'

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleLanguage}
        title="Switch Language (English / Tamil)"
        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${baseClass}`}
        aria-label="Toggle language between English and Tamil"
      >
        <Languages className="h-3.5 w-3.5 text-electric-500" />
        <span>{language === 'en' ? 'தமிழ்' : 'EN'}</span>
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className={`inline-flex items-center justify-center rounded-xl border p-1.5 transition-colors ${baseClass}`}
        aria-label="Toggle dark theme"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-amber-400" />
        ) : (
          <Moon className="h-4 w-4 text-navy-700 dark:text-slate-200" />
        )}
      </button>
    </div>
  )
}
