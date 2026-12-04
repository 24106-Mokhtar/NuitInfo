'use client'

/**
 * Sélecteur Débutant / Intermédiaire / Expert.
 * Boutons radio natifs (flèches du clavier incluses) présentés en segments.
 */
import { useId } from 'react'
import { Gauge, Sprout, Wrench } from 'lucide-react'
import { LEVELS, type ReaderLevel } from '@/lib/ai/types'

const ICONS = { debutant: Sprout, intermediaire: Gauge, expert: Wrench } as const

export default function LevelSwitch({
  level,
  onChange,
  legend = 'Votre niveau',
  compact = false,
}: {
  level: ReaderLevel
  onChange: (level: ReaderLevel) => void
  legend?: string
  compact?: boolean
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className={compact ? 'sr-only' : 'mb-2 text-sm font-semibold text-p-muted'}>{legend}</legend>
      {/* Mobile : 3 segments égaux sur une ligne ; écran large : largeur naturelle */}
      <div className="grid grid-cols-3 gap-1 rounded-p border border-p-line bg-p-surface-2 p-1 sm:inline-flex">
        {LEVELS.map((l) => {
          const Icon = ICONS[l.id]
          return (
            <label key={l.id} className="cursor-pointer" title={l.hint}>
              <input
                type="radio"
                name={name}
                value={l.id}
                checked={level === l.id}
                onChange={() => onChange(l.id)}
                className="peer sr-only"
              />
              <span className="flex items-center justify-center gap-1.5 rounded-[calc(var(--p-radius)*0.7)] px-1.5 py-2 text-[0.8125rem] sm:px-3 sm:text-sm font-semibold text-p-muted transition-colors hover:text-p-ink peer-checked:bg-p-accent peer-checked:text-p-accent-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]">
                <Icon aria-hidden="true" className="hidden size-4 shrink-0 min-[400px]:block" />
                {l.label}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
