import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SlidersHorizontal } from 'lucide-react'
import { getCatalog, getSport, getSportsWithProducts } from '@/lib/catalog'
import { COMPLEXITY_OPTIONS } from '@/lib/catalogFilters'
import Breadcrumb from '@/components/catalog/Breadcrumb'
import ProductGrid from '@/components/catalog/ProductGrid'

/** Une page par univers sportif contenant au moins un produit. */
export function generateStaticParams() {
  return getSportsWithProducts().map(({ sport }) => ({ sport: sport.slug }))
}

export async function generateMetadata({ params }: PageProps<'/sports/[sport]'>): Promise<Metadata> {
  const { sport } = await params
  const label = getSport(sport)?.label
  if (!label) return { title: 'Sport introuvable' }
  return {
    title: label,
    description: `${label} : les équipements du catalogue Caméléo, chacun avec une fiche adaptée à ses données.`,
    openGraph: { title: `${label} · Caméléo`, siteName: 'Caméléo' },
  }
}

export default async function SportPage({ params }: PageProps<'/sports/[sport]'>) {
  const { sport: slug } = await params
  const sport = getSport(slug)
  if (!sport) notFound()

  const items = getCatalog()
    .filter((p) => p.sport?.slug === sport.slug)
    .sort((a, b) => a.price - b.price)
  if (items.length === 0) notFound()
  const categories = [...new Set(items.map((p) => p.category))]
  // Photos du bandeau : les 3 produits les plus populaires de l'univers
  const covers = [...items].sort((a, b) => b.reviewCount - a.reviewCount).filter((p) => p.image).slice(0, 3)

  // Répartition des gabarits dans cet univers (montre que le caméléon varie)
  const byProfile = COMPLEXITY_OPTIONS.map((o) => ({ ...o, count: items.filter((p) => p.profile.id === o.profile).length })).filter(
    (o) => o.count > 0,
  )

  return (
    <>
      <section className="on-dark hero-glow text-white" aria-labelledby="sport-title">
        <div className="container-page grid items-center gap-8 py-10 sm:py-14 md:grid-cols-[1.3fr_1fr]">
          <div>
            <Breadcrumb
              items={[{ label: 'Accueil', href: '/' }, { label: 'Catalogue', href: '/produits' }, { label: sport.label }]}
              className="text-white/80"
            />
            <h1 id="sport-title" className="mt-4 font-display text-display font-black tracking-tight [font-stretch:112%]">
              {sport.label}
            </h1>
            <p className="mt-3 text-lg text-white/85">{sport.tagline}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Répartition des gabarits">
              <li className="rounded-full bg-star px-3 py-1 text-sm font-bold text-night-900">{items.length} produits</li>
              {byProfile.map((o) => (
                <li key={o.value} className="rounded-full border border-white/25 px-3 py-1 text-sm font-semibold text-white/90">
                  {o.count} {o.label.toLowerCase()}
                </li>
              ))}
            </ul>
          </div>
          <ul aria-hidden="true" className="hidden gap-3 md:flex">
            {covers.map((p, i) => (
              <li key={p.slug} className={`relative aspect-[3/4] flex-1 overflow-hidden rounded-xl bg-photo shadow-pop ${i === 1 ? '-translate-y-4' : ''}`}>
                <Image src={p.image ?? ''} alt="" fill priority sizes="15vw" className="object-cover mix-blend-multiply" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-page py-8 sm:py-10">
        <nav aria-label={`Catégories ${sport.label}`}>
          <ul className="flex flex-wrap items-center gap-2">
            {categories.map((c) => (
              <li key={c}>
                <Link
                  href={`/produits?sport=${sport.slug}&categorie=${encodeURIComponent(c)}`}
                  className="inline-block rounded-full border-2 border-line bg-surface px-4 py-1.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                >
                  {c}
                </Link>
              </li>
            ))}
            <li className="sm:ml-auto">
              <Link
                href={`/produits?sport=${sport.slug}`}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 text-sm font-bold text-accent underline-offset-4 hover:underline"
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" /> Filtrer dans le catalogue
              </Link>
            </li>
          </ul>
        </nav>

        <h2 className="sr-only">Produits {sport.label}</h2>
        <div className="mt-8">
          <ProductGrid items={items} headingLevel="h3" eagerCount={4} />
        </div>
      </div>
    </>
  )
}
