/**
 * CATALOGUE (côté serveur)
 * - Univers sportifs : data/catalog/sports.json
 * - Le sport d'un produit est déduit de son champ "sports" (jamais de son nom).
 * - Résumés légers pour les listes, produits similaires.
 */
import 'server-only'
import sportsData from '@/data/catalog/sports.json'
import { getAllProducts } from './products'
import { computeProfile } from './profile'
import type { BadgeId, ProductSummary } from './catalogFilters'
import { BUYBACK_MIN_PRICE } from './secondLife'
import type { Product } from './types'

export interface Sport {
  slug: string
  label: string
  tagline: string
  sports: string[]
}

export const SPORTS: Sport[] = sportsData.sports

/** Univers du produit : celui qui contient son premier sport reconnu. */
export function sportOf(product: Product): Sport | null {
  for (const s of product.sports.map((x) => x.toLowerCase())) {
    const sport = SPORTS.find((u) => u.sports.includes(s))
    if (sport) return sport
  }
  return null
}

export function getSport(slug: string): Sport | undefined {
  return SPORTS.find((s) => s.slug === slug)
}

/**
 * Catégorie affichée. Si la catégorie répète le sport ("Vélo" dans l'univers Vélo),
 * on utilise la nature du produit, plus précise ("Vélo gravel").
 */
export function categoryOf(product: Product): string {
  const sport = sportOf(product)
  const nature = product.nature.charAt(0).toUpperCase() + product.nature.slice(1)
  if (!product.category || product.category.toLowerCase() === sport?.label.toLowerCase()) return nature
  return product.category.charAt(0).toUpperCase() + product.category.slice(1)
}

/**
 * Badges des cartes, tous déduits des données (jamais du nom) :
 *  - nouveau : moins de 100 avis ;
 *  - seconde vie : prix ≥ seuil de reprise (même règle que le bloc "Seconde vie") ;
 *  - technique : gabarit technique.
 */
export function badgesOf(product: Product, profileId: string): BadgeId[] {
  const badges: BadgeId[] = []
  if (product.reviewCount < 100) badges.push('nouveau')
  if ((product.models[0]?.price ?? 0) >= BUYBACK_MIN_PRICE) badges.push('seconde-vie')
  if (profileId === 'technical') badges.push('technique')
  return badges
}

export function summarize(product: Product): ProductSummary {
  const model = product.models[0]
  const sport = sportOf(product)
  const profile = computeProfile(product)
  return {
    slug: product.slug,
    title: product.title,
    brand: product.brand,
    sport: sport ? { slug: sport.slug, label: sport.label } : null,
    category: categoryOf(product),
    price: model?.price ?? 0,
    previousPrice: model?.previousPrice ?? null,
    rating: product.rating,
    reviewCount: product.reviewCount,
    image: model?.images[0] ?? null,
    image2: model?.images[1] ?? product.models[1]?.images[0] ?? null,
    profile,
    badges: badgesOf(product, profile.id),
    quickAdd: {
      modelId: model?.id ?? '',
      packQuantity: product.packQuantity,
      colorLabel: model?.colorLabel ?? '',
      sizes: model?.sizes ?? [],
      variantNote: product.packQuantity > 1 ? `lot de ${product.packQuantity}` : null,
      available: model?.available ?? false,
    },
  }
}

export function getCatalog(): ProductSummary[] {
  return getAllProducts().map(summarize)
}

/** Univers ayant au moins un produit, avec le nombre de produits et une photo de couverture. */
export function getSportsWithProducts() {
  const catalog = getCatalog()
  return SPORTS.map((sport) => {
    const items = catalog.filter((p) => p.sport?.slug === sport.slug)
    // Photo de couverture : le produit le plus populaire de l'univers
    const cover = [...items].sort((a, b) => b.reviewCount - a.reviewCount).find((p) => p.image)
    return { sport, count: items.length, cover: cover?.image ?? null, categories: [...new Set(items.map((p) => p.category))] }
  }).filter((s) => s.count > 0)
}

/**
 * Produits similaires : même catégorie (+3), même univers (+2), prix proche (+1).
 * Règles simples et explicables.
 */
export function similarProducts(product: Product, limit = 4): ProductSummary[] {
  const me = summarize(product)
  return getCatalog()
    .filter((p) => p.slug !== me.slug)
    .map((p) => {
      let score = 0
      if (p.category === me.category) score += 3
      if (p.sport && p.sport.slug === me.sport?.slug) score += 2
      if (Math.abs(p.price - me.price) <= Math.max(20, me.price * 0.5)) score += 1
      return { p, score }
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score || b.p.reviewCount - a.p.reviewCount)
    .slice(0, limit)
    .map((x) => x.p)
}
