'use client'

/**
 * "Complexité : ●●○○○" + infobulle expliquant le calcul.
 * Infobulle accessible (WCAG 1.4.13) :
 *  - s'ouvre au survol ET au focus clavier (bouton dédié),
 *  - reste ouverte quand la souris passe dessus,
 *  - se ferme avec Échap.
 */
import { useId, useState } from 'react'
import { complexityLevel } from '@/lib/profile'
import type { ProductProfile } from '@/lib/types'

export default function ComplexityMeter({ profile }: { profile: ProductProfile }) {
  const [open, setOpen] = useState(false)
  const tipId = useId()
  const { level, label } = complexityLevel(profile.score)

  return (
    <div
      className="relative z-10 inline-flex items-center gap-2 text-sm"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <span className="text-caption text-muted">Complexité :</span>
      <span aria-hidden="true" className="tracking-[0.15em] text-accent">
        {'●'.repeat(level)}
        <span className="text-line">{'●'.repeat(5 - level)}</span>
      </span>
      <span className="sr-only">
        niveau {level} sur 5, {label}
      </span>

      <button
        type="button"
        aria-describedby={tipId}
        aria-label="Comment est calculée la complexité ?"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex size-6 items-center justify-center rounded-full border border-line text-xs font-bold text-muted transition-colors hover:border-accent hover:text-accent"
      >
        ?
      </button>

      <div
        id={tipId}
        role="tooltip"
        className={`absolute bottom-full left-0 mb-2 w-72 rounded-xl bg-night-900 p-3 text-xs leading-relaxed text-white shadow-pop ring-1 ring-white/10 ${
          open ? 'block' : 'hidden'
        }`}
      >
        <p className="font-semibold">
          Niveau {level}/5 ({label}), score {profile.score}
        </p>
        <p className="mt-1 text-white/85">
          Calculé à partir des données du produit : prix, nombre de blocs techniques, tableau de tailles, notice,
          niveau de pratique, vente en lot.
        </p>
        <ul className="mt-2 space-y-0.5">
          {profile.reasons.map((r) => (
            <li key={r.label} className="flex justify-between gap-3">
              <span>{r.label}</span>
              <span className="tabular-nums">{r.points > 0 ? `+${r.points}` : r.points}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
