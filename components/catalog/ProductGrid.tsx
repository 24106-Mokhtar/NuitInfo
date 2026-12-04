/**
 * Grille responsive de cartes produit (1 colonne mobile → 4 colonnes).
 * eagerCount : nombre de premières cartes dont la photo est chargée tout de suite
 * (grille visible dès l'arrivée sur la page = image LCP). Les autres restent en lazy.
 */
import type { ProductSummary } from '@/lib/catalogFilters'
import ProductCard from './ProductCard'

export default function ProductGrid({
  items,
  headingLevel = 'h2',
  eagerCount = 0,
}: {
  items: ProductSummary[]
  headingLevel?: 'h2' | 'h3'
  eagerCount?: number
}) {
  return (
    <ul className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} headingLevel={headingLevel} eager={i < eagerCount} />
        </li>
      ))}
    </ul>
  )
}
