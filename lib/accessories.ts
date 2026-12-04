/**
 * RECOMMANDATION D'ACCESSOIRES (règles explicables)
 * -------------------------------------------------
 * Chaque accessoire de data/enrichment/accessories.json déclare des règles :
 *   - text       : expression cherchée dans la fiche produit (+2 points, citation affichée)
 *   - categories : catégorie du produit                      (+1 point)
 *   - sports     : sport associé au produit                  (+1 point)
 *   - terrains   : terrain choisi dans la mise en situation  (+2 points)
 * Un accessoire n'est proposé que s'il a au moins une raison liée AU PRODUIT :
 * le terrain ne fait que renforcer (jamais de garde-boue pour une tente !).
 * On affiche les accessoires ayant au moins une raison, triés par score,
 * AVEC leurs raisons : la recommandation n'est jamais une boîte noire.
 */
import catalog from '@/data/enrichment/accessories.json'
import type { Product } from './types'
import { findSnippet, productSnippets, shorten } from './text'
import { TERRAINS } from './fieldScene'

interface AccessoryRule {
  id: string
  name: string
  icon: string
  search: string
  text?: string
  categories?: string[]
  sports?: string[]
  terrains?: string[]
}

export interface Recommendation {
  id: string
  name: string
  icon: string
  url: string
  score: number
  reasons: string[]
}

export function recommendAccessories(product: Product, terrainId: string | null, limit = 4): Recommendation[] {
  const snippets = productSnippets(product)
  const sports = product.sports.map((s) => s.toLowerCase())
  const terrain = TERRAINS.find((t) => t.id === terrainId)

  const results = (catalog.items as AccessoryRule[]).map((item) => {
    const reasons: string[] = []
    let score = 0
    let productScore = 0

    if (item.text) {
      const quote = findSnippet(snippets, new RegExp(item.text, 'i'))
      if (quote) {
        score += 2
        productScore += 2
        reasons.push(`La fiche indique : « ${shorten(quote.text, 110)} »`)
      }
    }
    if (item.categories?.includes(product.category)) {
      score += 1
      productScore += 1
      reasons.push(`Accessoire courant pour la catégorie « ${product.category} »`)
    }
    const sport = item.sports?.find((s) => sports.includes(s))
    if (sport) {
      score += 1
      productScore += 1
      reasons.push(`Produit associé au sport « ${sport} »`)
    }
    if (terrain && item.terrains?.includes(terrain.id)) {
      score += 2
      reasons.push(`Utile pour le terrain choisi : ${terrain.label.toLowerCase()}`)
    }

    return {
      id: item.id,
      name: item.name,
      icon: item.icon,
      url: `https://www.decathlon.fr/search?Ntt=${encodeURIComponent(item.search)}`,
      score,
      productScore,
      reasons,
    }
  })

  return results
    .filter((r) => r.productScore > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r): Recommendation => ({ id: r.id, name: r.name, icon: r.icon, url: r.url, score: r.score, reasons: r.reasons }))
}
