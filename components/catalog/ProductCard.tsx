/**
 * Carte produit du catalogue, en verre : la photo est posée dans une « vitrine » claire,
 * et au survol la carte se soulève avec une lueur de la couleur de son gabarit.
 * Le lien du titre couvre toute la carte (after:inset-0) ; le bouton d'ajout
 * rapide et l'infobulle de complexité restent des éléments interactifs séparés.
 */
import Link from 'next/link'
import { Leaf, Sparkles, Wrench } from 'lucide-react'
import { formatPrice } from '@/lib/pricing'
import { BADGES, type BadgeId, type ProductSummary } from '@/lib/catalogFilters'
import ComplexityMeter from '@/components/blocks/ComplexityMeter'
import Stars from '@/components/ui/Stars'
import CardMedia from './CardMedia'
import QuickAdd from './QuickAdd'

/** Lueur au survol : la couleur du gabarit (vert néon / bleu électrique / orange labo). */
const PROFILE_GLOW = {
  quick: 'rgb(198 255 61 / 0.45)',
  mid: 'rgb(61 123 255 / 0.55)',
  technical: 'rgb(255 122 26 / 0.5)',
} as const

const BADGE_STYLE: Record<BadgeId, { icon: typeof Leaf; className: string }> = {
  nouveau: { icon: Sparkles, className: 'bg-electric text-night-950' },
  'seconde-vie': { icon: Leaf, className: 'bg-neon text-night-950' },
  technique: { icon: Wrench, className: 'bg-orange text-night-950' },
}

export default function ProductCard({
  product,
  headingLevel = 'h2',
  eager = false,
}: {
  product: ProductSummary
  headingLevel?: 'h2' | 'h3'
  /** Photo chargée immédiatement (cartes visibles sans défiler) */
  eager?: boolean
}) {
  const Heading = headingLevel
  const discount = product.previousPrice && product.previousPrice > product.price ? Math.round((1 - product.price / product.previousPrice) * 100) : null

  return (
    <article
      style={{ '--card-glow': PROFILE_GLOW[product.profile.id] } as React.CSSProperties}
      className="glass glow-hover group relative flex h-full flex-col rounded-[20px] p-2 text-ink has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-[var(--focus)]"
    >
      <CardMedia image={product.image} image2={product.image2} eager={eager}>
        <ul className="absolute left-3 top-3 flex flex-col items-start gap-1.5" aria-label="Badges">
          {discount && <li className="rounded-full bg-night-950 px-2.5 py-1 font-mono text-caption font-bold text-neon">−{discount} %</li>}
          {product.badges.map((b) => {
            const { icon: Icon, className } = BADGE_STYLE[b]
            return (
              <li key={b} title={BADGES[b].hint} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-bold ${className}`}>
                <Icon aria-hidden="true" className="size-3.5" />
                {BADGES[b].label}
              </li>
            )
          })}
        </ul>
      </CardMedia>

      <div className="flex flex-1 flex-col gap-1.5 px-2.5 pb-2 pt-4">
        <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.14em] text-muted">
          {product.brand}
          <span className="font-medium normal-case tracking-normal"> · {product.category}</span>
        </p>
        <Heading className="font-display text-[1.08rem] font-bold leading-snug">
          <Link
            href={`/produits/${product.slug}`}
            className="line-clamp-2 focus-visible:outline-none after:absolute after:inset-0 after:rounded-[20px] after:content-[''] group-hover:text-accent"
          >
            {product.title}
          </Link>
        </Heading>
        {product.rating !== null && <Stars rating={product.rating} count={product.reviewCount} className="text-muted" />}

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <p className="leading-tight">
            <span className="font-display text-2xl font-extrabold tracking-tight">{formatPrice(product.price)}</span>
            {discount && (
              <span className="block text-caption text-muted line-through">
                <span className="sr-only">au lieu de </span>
                {formatPrice(product.previousPrice ?? 0)}
              </span>
            )}
          </p>
          <QuickAdd product={product} />
        </div>
        <div data-secondary="" className="border-t border-line pt-2.5">
          <ComplexityMeter profile={product.profile} />
        </div>
      </div>
    </article>
  )
}
