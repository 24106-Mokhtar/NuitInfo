'use client'

/**
 * Bascule mode clair / sombre.
 * Le thème est porté par <html data-theme> (posé avant l'affichage par le script de app/layout.tsx)
 * et mémorisé dans localStorage.
 */
import { useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'

type Theme = 'light' | 'dark'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}
const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export default function ThemeToggle() {
  // Côté serveur : mode sombre « Stade de nuit » (mode par défaut)
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'dark' as Theme)
  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  function toggle() {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // stockage indisponible : le choix vaut pour cette page seulement
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={next === 'dark' ? 'Activer le mode sombre' : 'Activer le mode clair'}
      title={next === 'dark' ? 'Mode sombre' : 'Mode clair'}
      className="grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-white/10"
    >
      {theme === 'dark' ? <Sun aria-hidden="true" className="size-5" /> : <Moon aria-hidden="true" className="size-5" />}
    </button>
  )
}
