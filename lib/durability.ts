/**
 * Indice de résistance (1 à 5) calculé UNIQUEMENT à partir des données du produit.
 * Chaque critère rempli ajoute 1 point, et la page affiche la liste des critères :
 * l'indice est donc explicable, pas "magique".
 */
import type { Product } from './types'

export interface DurabilityResult {
  score: number
  max: number
  criteria: { label: string; met: boolean }[]
}

export function computeDurability(product: Product): DurabilityResult {
  const texts = [...product.benefits, ...product.attributes].map((b) => `${b.label} ${b.value}`).join(' ')
  const lab = product.labTests ?? ''
  const guarantee = `${product.guaranteeText ?? ''}`

  const criteria = [
    { label: 'Renforts ou résistance annoncés', met: /résist|renfor|robust|solid/i.test(texts) },
    { label: 'Zones renforcées identifiées', met: product.attributes.some((a) => /zones renforc/i.test(a.label)) },
    { label: 'Testé en laboratoire (abrasion, lavages, normes…)', met: /abrasion|lavage|vieillissement|ISO|rigidit/i.test(lab) },
    { label: `Garantie d'au moins 2 ans`, met: (product.guaranteeYears ?? 0) >= 2 },
    { label: 'Garantie à vie sur une partie du produit', met: /à vie/i.test(guarantee) },
  ]

  // 1 point de base + 1 par critère, plafonné à 5
  const score = Math.min(5, 1 + criteria.filter((c) => c.met).length)
  return { score, max: 5, criteria }
}
