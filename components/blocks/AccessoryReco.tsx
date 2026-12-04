'use client'

/**
 * ACCESSOIRES RECOMMANDÉS
 * Règles explicables (lib/accessories.ts) : chaque carte dit POURQUOI elle est là.
 * La liste se met à jour quand on change de terrain dans la mise en situation.
 */
import { useMemo } from 'react'
import { recommendAccessories } from '@/lib/accessories'
import { useSelection } from './SelectionContext'
import NamedIcon from '@/components/ui/NamedIcon'

export default function AccessoryReco({ title = 'Pour aller avec', limit = 4 }: { title?: string; limit?: number }) {
  const { product, terrain } = useSelection()
  const recos = useMemo(() => recommendAccessories(product, terrain, limit), [product, terrain, limit])
  if (recos.length === 0) return null

  return (
    <section data-secondary="" aria-labelledby="reco-title">
      <h2 id="reco-title" className="font-heading text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-p-muted">Sélection par règles, mise à jour selon le terrain choisi. Catalogue simulé, sans prix.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
        {recos.map((r) => (
          <li key={r.id} className="card animate-enter flex flex-col gap-2 p-4">
            <span aria-hidden="true" className="grid size-11 place-items-center rounded-2xl bg-p-accent/15 text-p-accent">
              <NamedIcon name={r.icon} className="size-6" />
            </span>
            <h3 className="font-semibold">{r.name}</h3>
            <ul className="space-y-1 text-xs text-p-muted">
              {r.reasons.map((reason) => <li key={reason}>• {reason}</li>)}
            </ul>
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="mt-auto text-sm font-semibold text-p-accent underline underline-offset-2"
            >
              Voir sur decathlon.fr<span className="sr-only"> : {r.name} (nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
