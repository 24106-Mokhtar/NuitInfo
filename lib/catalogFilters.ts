/**
 * FILTRES ET TRI DU CATALOGUE (fonctions pures, utilisables côté client)
 * Les filtres vivent dans l'URL : un lien filtré peut être partagé.
 *   ?q=casque&sport=velo&categorie=Casques&min=10&max=100&complexite=simple,technique&tri=prix-asc
 */
import type { ProductProfile, ProfileId } from './types'

/** Résumé léger d'un produit, envoyé au navigateur pour la liste. */
export interface ProductSummary {
  slug: string
  title: string
  brand: string
  sport: { slug: string; label: string } | null
  category: string
  price: number
  previousPrice: number | null
  rating: number | null
  reviewCount: number
  image: string | null
  /** 2e photo (affichée au survol de la carte), si elle existe */
  image2: string | null
  profile: ProductProfile
  /** Badges calculés à partir des données (voir lib/catalog.ts > badgesOf) */
  badges: BadgeId[]
  /** Données minimales pour l'ajout rapide au panier depuis la carte */
  quickAdd: { modelId: string; packQuantity: number; colorLabel: string; sizes: { label: string; available: boolean }[]; variantNote: string | null; available: boolean }
}

export type BadgeId = 'nouveau' | 'seconde-vie' | 'technique'

export const BADGES: Record<BadgeId, { label: string; hint: string }> = {
  nouveau: { label: 'Nouveau', hint: 'Moins de 100 avis : produit arrivé récemment dans le catalogue (règle de démonstration).' },
  'seconde-vie': { label: 'Seconde vie', hint: 'Prix ≥ 30 € : éligible à la reprise et à la revente d’occasion (service simulé).' },
  technique: { label: 'Technique', hint: 'Score de complexité élevé : fiche experte.' },
}

/** Libellés publics des profils (et valeurs utilisées dans l'URL). */
export const COMPLEXITY_OPTIONS: { value: string; profile: ProfileId; label: string }[] = [
  { value: 'simple', profile: 'quick', label: 'Simple' },
  { value: 'polyvalent', profile: 'mid', label: 'Polyvalent' },
  { value: 'technique', profile: 'technical', label: 'Technique' },
]

export const SORT_OPTIONS = [
  { value: 'popularite', label: 'Popularité' },
  { value: 'note', label: 'Meilleures notes' },
  { value: 'prix-asc', label: 'Prix croissant' },
  { value: 'prix-desc', label: 'Prix décroissant' },
] as const

export type SortValue = (typeof SORT_OPTIONS)[number]['value']

export interface Filters {
  q: string
  sport: string
  category: string
  min: number | null
  max: number | null
  complexity: string[]
  sort: SortValue
}

const toNumber = (v: string | null) => (v && !Number.isNaN(Number(v)) ? Number(v) : null)

export function parseFilters(params: URLSearchParams): Filters {
  const sort = params.get('tri')
  return {
    q: params.get('q') ?? '',
    sport: params.get('sport') ?? '',
    category: params.get('categorie') ?? '',
    min: toNumber(params.get('min')),
    max: toNumber(params.get('max')),
    complexity: (params.get('complexite') ?? '').split(',').filter((c) => COMPLEXITY_OPTIONS.some((o) => o.value === c)),
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortValue) : 'popularite',
  }
}

/** Filtres -> chaîne de requête (les valeurs par défaut sont omises pour des URL courtes). */
export function filtersToQuery(f: Filters): string {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.sport) p.set('sport', f.sport)
  if (f.category) p.set('categorie', f.category)
  if (f.min !== null) p.set('min', String(f.min))
  if (f.max !== null) p.set('max', String(f.max))
  if (f.complexity.length) p.set('complexite', f.complexity.join(','))
  if (f.sort !== 'popularite') p.set('tri', f.sort)
  return p.toString()
}

/** Recherche insensible à la casse et aux accents. */
function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export function applyFilters(items: ProductSummary[], f: Filters): ProductSummary[] {
  const q = normalizeText(f.q.trim())
  const profiles = COMPLEXITY_OPTIONS.filter((o) => f.complexity.includes(o.value)).map((o) => o.profile)

  const filtered = items.filter(
    (p) =>
      (!q || normalizeText(`${p.title} ${p.brand} ${p.category}`).includes(q)) &&
      (!f.sport || p.sport?.slug === f.sport) &&
      (!f.category || p.category === f.category) &&
      (f.min === null || p.price >= f.min) &&
      (f.max === null || p.price <= f.max) &&
      (profiles.length === 0 || profiles.includes(p.profile.id)),
  )

  const sorters: Record<SortValue, (a: ProductSummary, b: ProductSummary) => number> = {
    popularite: (a, b) => b.reviewCount - a.reviewCount,
    note: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount,
    'prix-asc': (a, b) => a.price - b.price,
    'prix-desc': (a, b) => b.price - a.price,
  }
  return [...filtered].sort(sorters[f.sort])
}
