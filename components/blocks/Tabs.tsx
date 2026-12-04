'use client'

/**
 * Onglets accessibles (modèle WAI-ARIA) :
 * flèches ←/→ pour changer d'onglet, Début/Fin pour le premier/dernier.
 * Un indicateur glisse sous l'onglet actif ; le panneau apparaît en fondu.
 * Les panneaux inactifs restent dans le DOM (hidden) : contenu indexable.
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
}

export default function Tabs({ tabs, label }: { tabs: TabItem[]; label: string }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const indicator = useRef<HTMLSpanElement>(null)

  // Position de l'indicateur : mesurée dans le DOM puis appliquée directement (pas de re-rendu)
  useLayoutEffect(() => {
    const place = () => {
      const tab = refs.current[active]
      const bar = indicator.current
      if (!tab || !bar) return
      bar.style.width = `${tab.offsetWidth}px`
      bar.style.transform = `translateX(${tab.offsetLeft}px)`
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [active])

  function select(index: number) {
    const i = (index + tabs.length) % tabs.length
    setActive(i)
    refs.current[i]?.focus()
  }

  function onKeyDown(e: KeyboardEvent) {
    const actions: Record<string, () => void> = {
      ArrowRight: () => select(active + 1),
      ArrowLeft: () => select(active - 1),
      Home: () => select(0),
      End: () => select(tabs.length - 1),
    }
    const action = actions[e.key]
    if (action) {
      e.preventDefault()
      action()
    }
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="no-scrollbar relative flex gap-1 overflow-x-auto border-b-2 border-p-line"
      >
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`panel-${t.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`shrink-0 px-4 py-3.5 font-tech text-lg font-semibold uppercase tracking-wide transition-colors ${
              i === active ? 'text-p-accent' : 'text-p-muted hover:text-p-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
        <span
          ref={indicator}
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 h-1 rounded-full bg-p-accent transition-[transform,width] duration-300 ease-out"
        />
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.id}
          id={`panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${t.id}`}
          hidden={i !== active}
          tabIndex={0}
          className="animate-enter py-6"
        >
          {t.content}
        </div>
      ))}
    </div>
  )
}
