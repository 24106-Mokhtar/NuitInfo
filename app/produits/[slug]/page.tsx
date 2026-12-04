import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllProducts, getProduct } from '@/lib/products'
import { computeProfile } from '@/lib/profile'
import { categoryOf, similarProducts, sportOf } from '@/lib/catalog'
import TemplateSwitcher from '@/components/templates/TemplateSwitcher'
import Breadcrumb from '@/components/catalog/Breadcrumb'
import ProductGrid from '@/components/catalog/ProductGrid'
import ReviewsList from '@/components/blocks/ReviewsList'
import SmartReviews from '@/components/ai/SmartReviews'
import { defaultLevelFor } from '@/lib/ai/types'
import ReadAloudSource from '@/components/a11y/ReadAloudSource'
import { readingText } from '@/lib/readAloud'
import workshopEnrichment from '@/data/enrichment/workshop.json'
import type { WorkshopService } from '@/components/blocks/WorkshopAvailability'

/** Toutes les fiches sont pré-générées au build (une par fichier JSON). */
export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/produits/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) return { title: 'Produit introuvable' }
  // Onglet : « Titre du produit · Caméléo » (gabarit défini dans app/layout.tsx)
  const image = product.models[0]?.images[0]
  return {
    title: product.title,
    description: product.catchline,
    openGraph: {
      type: 'website',
      siteName: 'Caméléo',
      title: `${product.title} · Caméléo`,
      description: product.catchline,
      ...(image ? { images: [{ url: image, alt: product.title }] } : {}),
    },
  }
}

export default async function ProductPage({ params }: PageProps<'/produits/[slug]'>) {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) notFound()

  const profile = computeProfile(product)
  const sport = sportOf(product)
  const category = categoryOf(product)
  const similar = similarProducts(product)
  // Services d'atelier (données simulées) associés à la catégorie, s'il y en a
  const workshop = (workshopEnrichment as unknown as Record<string, WorkshopService[] | string>)[product.category]
  const services = Array.isArray(workshop) ? workshop : []

  return (
    <div data-profile={profile.id} className={`product-theme min-h-full ${profile.id === 'technical' ? 'lab-grid' : ''}`}>
      {/* Accueil > Running > Chaussures > Produit */}
      <Breadcrumb
        className="mx-auto max-w-7xl px-4 pt-5 text-p-muted sm:px-6"
        items={[
          { label: 'Accueil', href: '/' },
          ...(sport ? [{ label: sport.label, href: `/sports/${sport.slug}` }] : [{ label: 'Catalogue', href: '/produits' }]),
          { label: category, href: `/produits?${sport ? `sport=${sport.slug}&` : ''}categorie=${encodeURIComponent(category)}` },
          { label: product.title },
        ]}
      />

      {/* Texte de la lecture vocale (bouton de la fiche + barre d'accessibilité) */}
      <ReadAloudSource id={product.slug} title={product.title} text={readingText(product)} />
      <TemplateSwitcher product={product} profile={profile} workshopServices={services} />

      <div className="mx-auto max-w-7xl space-y-14 px-4 pb-28 sm:px-6 lg:pb-16">
        <ReviewsList product={product}>
          {/* Niveau 4 : avis regroupés par thème + points forts / faibles */}
          <SmartReviews slug={product.slug} reviews={product.reviews} defaultLevel={defaultLevelFor(profile.id)} />
        </ReviewsList>

        {similar.length > 0 && (
          <section data-secondary="" aria-labelledby="similaires">
            <h2 id="similaires" className="mb-6 font-heading text-3xl font-bold">Produits similaires</h2>
            <ProductGrid items={similar} headingLevel="h3" />
          </section>
        )}
      </div>
    </div>
  )
}
