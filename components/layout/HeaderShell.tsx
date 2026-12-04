'use client'

/**
 * Coque de l'en-tête : barre en verre collante qui se densifie au défilement
 * (attribut data-scrolled, styles dans globals.css). Aucun setState : l'état
 * du défilement est lu via useSyncExternalStore.
 */
import { useSyncExternalStore, type ReactNode } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}

export default function HeaderShell({ children }: { children: ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 12, () => false)
  return (
    <header
      data-scrolled={scrolled ? '' : undefined}
      className="site-header on-dark glass-night sticky top-0 z-40 border-x-0 border-t-0 text-white"
    >
      {children}
    </header>
  )
}
