/**
 * SECONDE VIE : réparabilité, pièces, reprise, fin de vie.
 * - L'indice de réparabilité (/10) est calculé à partir des données réelles.
 * - L'estimation de reprise est une SIMULATION (formule affichée à l'écran).
 */
import type { Product } from './types'

export interface RepairCriterion {
  label: string
  points: number
  max: number
}

export function repairabilityScore(product: Product, hasWorkshop: boolean) {
  const criteria: RepairCriterion[] = [
    { label: 'Pièces détachées référencées', points: product.sparePartsUrl ? 3 : 0, max: 3 },
    { label: "Notice d'utilisation disponible", points: product.noticeUrl ? 2 : 0, max: 2 },
    { label: 'Service atelier pour cette catégorie', points: hasWorkshop ? 2 : 0, max: 2 },
    { label: 'Garantie de 2 ans ou plus', points: (product.guaranteeYears ?? 0) >= 2 ? 1 : 0, max: 1 },
    { label: 'Garantie à vie sur une partie', points: /à vie/i.test(product.guaranteeText ?? '') ? 1 : 0, max: 1 },
    { label: "Conseils d'entretien fournis", points: product.care.length > 0 ? 1 : 0, max: 1 },
  ]
  return { score: criteria.reduce((s, c) => s + c.points, 0), max: 10, criteria }
}

export const CONDITIONS = [
  { id: 'neuf', label: 'Comme neuf', rate: 0.6 },
  { id: 'tres-bon', label: 'Très bon état', rate: 0.45 },
  { id: 'bon', label: 'Bon état', rate: 0.3 },
] as const

/**
 * Estimation SIMULÉE de reprise : prix × taux selon l'état × 0,85 par année d'usage.
 */
export function estimateBuyback(price: number, conditionRate: number, years: number): number {
  return Math.round(price * conditionRate * Math.pow(0.85, years))
}

/** Produit textile ? (déduit de la composition) -> filière de collecte textile. */
export function isTextile(product: Product): boolean {
  return product.models.some((m) => /coton|polyester|polyamide|élasthanne|laine/i.test(m.composition ?? ''))
}

/** Le produit vaut-il la peine d'être revendu ? (seuil simple et assumé) */
export const BUYBACK_MIN_PRICE = 30
