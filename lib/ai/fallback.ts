/**
 * TEXTES DE REPLI (sans IA)
 * Générés par du code à partir des seules données du JSON, pour chaque niveau.
 * Utilisés : sans clé API, si l'API échoue, ou si le garde-fou rejette la réponse.
 * Fonctions pures : le navigateur les calcule aussi pour un changement de niveau instantané.
 */
import type { Product, Review } from '@/lib/types'
import { REVIEW_THEMES, type AdaptResult, type ReaderLevel, type ReviewInsights, type Sentiment, type ThemeId } from './types'

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const firstSentence = (s: string) => plain(s).split(/(?<=[.!?])\s/)[0] ?? ''

/* ===================================================================
   1. DESCRIPTION ADAPTÉE
   =================================================================== */
export function fallbackAdapt(product: Product, level: ReaderLevel, notice: string | null = null): AdaptResult {
  const nature = capitalize(product.nature || product.category)
  const sizes = product.models[0]?.sizes.filter((s) => s.available).map((s) => s.label) ?? []
  const benefits = product.benefits.map((b) => ({ label: capitalize(b.label), text: b.value }))
  const base = { level, source: 'repli' as const, notice }

  if (level === 'debutant') {
    const points = benefits.slice(0, 3)
    if (sizes.length > 1) {
      points.push({ label: 'Taille', text: `Existe en ${sizes.join(', ')}. Le guide des tailles de la page vous aide à choisir.` })
    }
    return {
      ...base,
      title: `${nature} : l’essentiel`,
      text: capitalize(plain(product.designedFor) || firstSentence(product.catchline)),
      points,
      sections: [],
    }
  }

  if (level === 'intermediaire') {
    return {
      ...base,
      title: `${nature} : ce qu’il faut savoir`,
      text: plain(product.catchline),
      points: benefits,
      sections: product.attributes.length ? [{ heading: 'Caractéristiques', items: product.attributes.slice(0, 8) }] : [],
    }
  }

  // Expert : une section par bloc technique, chaque ligne "Libellé : valeur" devient une entrée
  const sections: AdaptResult['sections'] = product.features.map((f) => ({
    heading: capitalize(f.title.toLowerCase()),
    items: plain(f.text.replace(/\n/g, ' ¶ '))
      .split(' ¶ ')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const m = line.match(/^([^:]{2,40})\s:\s(.+)$/)
        return m ? { label: m[1], value: m[2] } : { label: '', value: line }
      }),
  }))
  if (product.attributes.length) sections.push({ heading: 'Caractéristiques', items: product.attributes })
  const extra = [
    product.weight && { label: 'Poids', value: product.weight },
    product.guaranteeYears !== null && { label: 'Garantie', value: `${product.guaranteeYears} ans` },
    product.usageRestriction && { label: 'Restriction', value: product.usageRestriction },
  ].filter((x): x is { label: string; value: string } => Boolean(x))
  if (extra.length) sections.push({ heading: 'Garantie et usage', items: extra })

  return { ...base, title: `${product.title} : fiche technique`, text: plain(product.catchline), points: benefits, sections }
}

/* ===================================================================
   2. ANALYSE DES AVIS (règles par mots-clés)
   =================================================================== */
const THEME_KEYWORDS: Record<ThemeId, RegExp> = {
  confort: /confort|agréable|doux|douce|souple|léger|légère|aéré|respirant|irritation|ampoule|on l.oublie|frais/i,
  solidite: /solide|résist|durab|tient|tenu|usé|s.usent|usure|trou|abîm|cass|déchir|fragile|lavage|qualité de fabrication|après \d+/i,
  taille: /taille|pointure|ajust|serré|grand|petit|tour de|échanger|morpholog|cadre/i,
  prix: /prix|€|rapport qualité|cher|pas cher|budget|vaut/i,
  usage: /facile|simple|pratique|montage|installer|monter|gonfl|prise en main|réglage|intuitif|d.une main/i,
  performance: /performan|rapide|vitesse|précis|grip|accroche|freinage|rendement|autonomie|gps|chrono|étanche|isol|chaud/i,
}

/** Indices d'une difficulté de taille (hésitation, conseil, coupe serrée…). */
const SIZE_WARNING = /entre .{1,12} et |hésit|conseill|serr|trop (grand|petit|large|court)|taille (au-dessus|en dessous|de plus|de moins)/i

/** Thèmes utiles selon le niveau du lecteur (pour choisir les avis mis en avant). */
const LEVEL_THEMES: Record<ReaderLevel, ThemeId[]> = {
  debutant: ['taille', 'usage', 'confort'],
  intermediaire: ['prix', 'confort', 'solidite'],
  expert: ['performance', 'solidite', 'taille'],
}

const LEVEL_REASON: Record<ReaderLevel, string> = {
  debutant: 'utile pour un premier achat',
  intermediaire: 'utile pour comparer',
  expert: 'détail utile pour un pratiquant exigeant',
}

const reviewText = (r: Review) => `${r.title} ${r.text}`

function sentimentOf(ratings: number[]): Sentiment {
  const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length
  return avg >= 4 ? 'positif' : avg >= 3 ? 'mitige' : 'negatif'
}

/** Thèmes détectés dans chaque avis (index de l'avis → thèmes). */
export function themesByReview(reviews: Review[]): ThemeId[][] {
  return reviews.map((r) => REVIEW_THEMES.filter((t) => THEME_KEYWORDS[t.id].test(reviewText(r))).map((t) => t.id))
}

export function fallbackReviews(reviews: Review[], level: ReaderLevel, notice: string | null = null): ReviewInsights {
  const tagged = themesByReview(reviews)
  const total = reviews.length

  const themes = REVIEW_THEMES.map((t) => {
    const reviewIndexes = tagged.flatMap((ids, i) => (ids.includes(t.id) ? [i] : []))
    if (!reviewIndexes.length) return null
    const sentiment = sentimentOf(reviewIndexes.map((i) => reviews[i].rating))
    const titles = reviewIndexes.map((i) => `« ${reviews[i].title} »`).join(', ')
    return {
      id: t.id,
      label: t.label,
      count: reviewIndexes.length,
      percent: Math.round((reviewIndexes.length / total) * 100),
      sentiment,
      summary: `${reviewIndexes.length} avis sur ${total} en parlent : ${titles}.`,
      reviewIndexes,
    }
  })
    .filter((t): t is NonNullable<typeof t> => t !== null)
    .sort((a, b) => b.count - a.count)

  const strengths = themes.filter((t) => t.sentiment === 'positif').map((t) => `${t.label} : apprécié (${t.count} avis sur ${total})`)
  const weaknesses = [
    ...themes.filter((t) => t.sentiment !== 'positif').map((t) => `${t.label} : avis ${t.sentiment === 'mitige' ? 'partagés' : 'négatifs'}`),
    // Un avis qui hésite entre deux tailles ou signale un ajustement reste un point de vigilance
    ...reviews.filter((r) => r.rating <= 4 && THEME_KEYWORDS.taille.test(reviewText(r)) && SIZE_WARNING.test(reviewText(r))).map((r) => `Vigilance sur la taille : « ${r.text} »`),
  ]

  // Avis mis en avant : ceux qui parlent des thèmes utiles au niveau choisi
  const wanted = LEVEL_THEMES[level]
  const highlighted = tagged
    .map((ids, index) => ({ index, hits: ids.filter((id) => wanted.includes(id)) }))
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => wanted.indexOf(a.hits[0]) - wanted.indexOf(b.hits[0]) || b.hits.length - a.hits.length)
    .slice(0, 2)
    .map(({ index, hits }) => ({
      index,
      reason: `Parle de ${hits.map((h) => REVIEW_THEMES.find((t) => t.id === h)!.label.toLowerCase()).join(' et ')} : ${LEVEL_REASON[level]}.`,
    }))

  return { level, total, themes, strengths, weaknesses: weaknesses.length ? weaknesses : [], highlighted, source: 'repli', notice }
}
