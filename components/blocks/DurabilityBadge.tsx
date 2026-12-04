/**
 * Indicateur de résistance : jauge en segments + critères qui l'expliquent.
 * Le dessin est décoratif ; l'information est portée par le texte.
 */
import { computeDurability } from '@/lib/durability'
import type { Product } from '@/lib/types'
import { Check, Minus } from 'lucide-react'

export default function DurabilityBadge({ product, title = 'Résistance' }: { product: Product; title?: string }) {
  const { score, max, criteria } = computeDurability(product)

  return (
    <section aria-labelledby="durability-title" className="card p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="durability-title" className="font-heading text-lg font-bold">{title}</h2>
        <p className="font-bold">
          {score}/{max}
          <span className="sr-only"> : indice de résistance calculé à partir des données produit</span>
        </p>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-3 flex-1 rounded-full ${i < score ? 'bg-p-accent' : 'bg-p-line'}`} />
        ))}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-p-muted underline-offset-2 hover:underline">Comment est calculé cet indice ?</summary>
        <ul className="mt-2 space-y-1">
          {criteria.map((c) => (
            <li key={c.label} className={c.met ? '' : 'text-p-muted'}>
              {c.met ? <Check aria-hidden="true" className="inline size-4 align-[-3px] text-p-accent" /> : <Minus aria-hidden="true" className="inline size-4 align-[-3px]" />} {c.label}
              <span className="sr-only">{c.met ? ' : oui' : ' : non'}</span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
