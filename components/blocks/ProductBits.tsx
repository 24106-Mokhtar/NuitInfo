/**
 * Petits éléments d'affichage partagés par les gabarits :
 * note des avis, bandeau "données simulées", liste de caractéristiques.
 */
import { ExternalLink, FlaskConical } from 'lucide-react'
import type { LabeledValue, Product } from '@/lib/types'
import Stars from '@/components/ui/Stars'

export function Rating({ product }: { product: Product }) {
  if (product.rating === null) return null
  return (
    <a href="#avis" className="inline-block rounded-md text-p-muted underline-offset-4 hover:underline">
      <Stars rating={product.rating} count={product.reviewCount} size="md" />
    </a>
  )
}

export function DemoNotice({ product }: { product: Product }) {
  if (!product.demoNotice) return null
  return (
    <div role="note" className="flex gap-3 rounded-p border border-dashed border-p-line bg-p-surface-2/70 px-4 py-3 text-sm">
      <FlaskConical aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-p-accent" />
      <p>
        <strong>Données en partie simulées.</strong> {product.demoNotice}
        {product.productUrl && (
          <>
            {' '}
            <a href={product.productUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-p-accent underline underline-offset-2">
              Voir le produit sur decathlon.fr<span className="sr-only"> (nouvel onglet)</span>
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
          </>
        )}
      </p>
    </div>
  )
}

/** Liste de définitions (caractéristique : valeur). */
export function SpecList({ items, dense = false }: { items: LabeledValue[]; dense?: boolean }) {
  return (
    <dl className={`grid gap-x-8 ${dense ? 'sm:grid-cols-2' : ''}`}>
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-[minmax(8rem,40%)_1fr] gap-3 border-b border-p-line py-2.5 transition-colors hover:bg-p-surface-2/50">
          <dt className="font-semibold">{item.label}</dt>
          <dd className="text-p-ink/90">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
