'use client'

/**
 * Menu mobile : bouton burger animé (3 barres → croix) + panneau déroulant.
 * Échap ferme le menu et rend le focus au bouton ; la navigation le referme.
 */
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import NavLink from './NavLink'
import HeaderSearch from './HeaderSearch'

interface SportLink {
  slug: string
  label: string
  count: number
}

export default function MobileMenu({ sports }: { sports: SportLink[] }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)

  // Fermeture au changement de page (pattern "état dérivé" recommandé par React)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="menu-mobile"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        onClick={() => setOpen((o) => !o)}
        className="burger grid size-10 place-items-center rounded-full text-white hover:bg-white/15"
      >
        <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
          <span className="block h-0.5 rounded bg-current" />
          <span className="block h-0.5 rounded bg-current" />
          <span className="block h-0.5 rounded bg-current" />
        </span>
      </button>

      <div
        id="menu-mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full bg-night-950/95 backdrop-blur-xl max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 shadow-pop"
      >
        <div className="page-enter space-y-5 px-4 py-5">
          <HeaderSearch id="recherche-mobile" />
          <nav aria-label="Menu principal (mobile)">
            <ul className="space-y-1">
              <li><NavLink href="/" className="w-full py-2.5 text-base">Accueil</NavLink></li>
              <li><NavLink href="/produits" className="w-full py-2.5 text-base">Tout le catalogue</NavLink></li>
            </ul>
            <p className="mb-2 mt-5 px-3 text-caption font-bold uppercase tracking-widest text-neon">Sports</p>
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {sports.map((s) => (
                <li key={s.slug}>
                  <NavLink href={`/sports/${s.slug}`} className="w-full justify-between py-2.5 text-base">
                    {s.label}
                    <span className="flex items-center gap-1 text-caption font-normal text-white/70">
                      {s.count} <ChevronRight aria-hidden="true" className="size-4" />
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  )
}
