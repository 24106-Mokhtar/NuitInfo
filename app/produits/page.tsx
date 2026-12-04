import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getCatalog, getSportsWithProducts } from '@/lib/catalog'
import ProductBrowser from '@/components/catalog/ProductBrowser'
import ProductGrid from '@/components/catalog/ProductGrid'
import Breadcrumb from '@/components/catalog/Breadcrumb'

export const metadata: Metadata = {
  title: 'Catalogue',
  description: 'Tout le catalogue Caméléo : filtres par sport, catégorie, prix et complexité de fiche.',
  openGraph: { title: 'Catalogue · Caméléo', description: 'Tout le catalogue Caméléo : filtres par sport, catégorie, prix et complexité de fiche.' },
}

/**
 * Catalogue complet. Les filtres sont lus dans l'URL par ProductBrowser (client).
 * Pendant le chargement, la liste complète s'affiche (Suspense) : la page reste utile
 * même sans JavaScript.
 */
export default function ProductsPage() {
  const items = getCatalog().sort((a, b) => b.reviewCount - a.reviewCount)
  const sports = getSportsWithProducts().map(({ sport }) => ({ slug: sport.slug, label: sport.label }))

  return (
    <>
      {/* En-tête : titre géant + compteurs */}
      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-48 size-[36rem] rounded-full bg-electric/20 blur-[120px]" />
        <div className="container-page relative flex flex-wrap items-end justify-between gap-8 pb-10 pt-8 sm:pt-12">
          <div className="max-w-2xl">
            <Breadcrumb items={[{ label: 'Accueil', href: '/' }, { label: 'Catalogue' }]} className="text-muted" />
            <h1 className="mt-5 font-display text-display font-extrabold">
              Le <span className="text-glow">catalogue</span>
            </h1>
            <p className="mt-4 text-lg text-muted">
              Chaque fiche change de forme selon le produit : son gabarit (simple, polyvalent ou technique) est calculé à
              partir de ses données, jamais à partir de son nom.
            </p>
          </div>
          <dl className="flex gap-3">
            {[
              [items.length, 'produits'],
              [sports.length, 'sports'],
              [3, 'gabarits'],
            ].map(([n, label]) => (
              <div key={label} className="glass min-w-24 rounded-2xl px-4 py-3">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block font-mono text-2xl font-bold">{String(n).padStart(2, '0')}</span>
                  <span className="text-caption text-muted">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="container-page pb-16">
        <Suspense fallback={<ProductGrid items={items} eagerCount={4} />}>
          <ProductBrowser items={items} sports={sports} />
        </Suspense>
      </div>
    </>
  )
}
