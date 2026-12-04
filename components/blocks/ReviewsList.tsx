/**
 * Avis clients. Les textes sont des EXEMPLES SIMULÉS (les JSON officiels ne
 * contiennent que la note moyenne et le nombre d'avis, qui eux sont réels).
 */
import { MessageSquareQuote } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Product } from '@/lib/types'
import Stars from '@/components/ui/Stars'

/** children : bloc d'analyse des avis (SmartReviews, niveau 4) affiché avant la liste. */
export default function ReviewsList({ product, children }: { product: Product; children?: ReactNode }) {
  if (product.reviews.length === 0) return null

  return (
    <section id="avis" aria-labelledby="avis-title" className="card scroll-mt-36 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="avis-title" className="flex items-center gap-2 font-heading text-3xl font-bold">
          <MessageSquareQuote aria-hidden="true" className="size-7 text-p-accent" />
          Avis clients
        </h2>
        {product.rating !== null && (
          <Stars rating={product.rating} count={product.reviewCount} size="md" />
        )}
      </div>
      <p className="mt-1 text-sm text-p-muted">
        Note et nombre d&apos;avis réels. Les avis détaillés ci-dessous sont des exemples simulés pour la démonstration.
      </p>
      {children && <div className="mt-5">{children}</div>}
      <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-p-muted">Tous les avis</h3>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {product.reviews.map((r) => (
          <li key={`${r.author}-${r.date}`} className="rounded-p border border-p-line bg-p-surface-2/60 p-5">
            <Stars rating={r.rating} />
            <p className="mt-1 font-semibold">{r.title}</p>
            <p className="mt-1 text-sm">{r.text}</p>
            <p className="mt-2 text-xs text-p-muted">
              {r.author} · <time dateTime={r.date}>{new Date(r.date).toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
