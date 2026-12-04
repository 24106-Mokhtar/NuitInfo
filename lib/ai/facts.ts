/**
 * FAITS PRODUIT envoyés au LLM + GARDE-FOU anti-invention.
 * Fonctions pures (utilisables côté navigateur et serveur).
 *
 * Le LLM ne reçoit QUE ces faits. Après sa réponse, on vérifie que chaque
 * nombre qu'il écrit (poids, vitesses, garantie, prix…) existe bien dans les
 * faits : sinon la réponse est rejetée et le texte de repli est affiché.
 */
import { formatPrice } from '@/lib/pricing'
import type { Product } from '@/lib/types'

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

export interface ProductFacts {
  nom: string
  marque: string
  type: string
  categorie: string
  sports: string[]
  prix: string
  accroche: string
  concu_pour: string
  description: string
  atouts: { nom: string; valeur: string }[]
  caracteristiques: { nom: string; valeur: string }[]
  details_techniques: { titre: string; texte: string }[]
  niveaux_de_pratique: string[]
  tailles: string[]
  garantie: string | null
  poids: string | null
  restriction_usage: string | null
  entretien: string[]
  tableau_tailles: { ligne: string; valeurs: Record<string, string> }[] | null
}

export function productFacts(product: Product): ProductFacts {
  const model = product.models[0]
  return {
    nom: product.title,
    marque: product.brand,
    type: product.nature,
    categorie: product.category,
    sports: product.sports,
    prix: model ? formatPrice(model.price) : '',
    accroche: plain(product.catchline),
    concu_pour: plain(product.designedFor),
    description: plain(product.description),
    atouts: product.benefits.map((b) => ({ nom: b.label, valeur: b.value })),
    caracteristiques: product.attributes.map((a) => ({ nom: a.label, valeur: a.value })),
    details_techniques: product.features.map((f) => ({ titre: f.title, texte: plain(f.text) })),
    niveaux_de_pratique: product.practiceLevels,
    tailles: model?.sizes.map((s) => s.label) ?? [],
    garantie:
      product.guaranteeYears !== null ? `${product.guaranteeYears} ans${product.guaranteeText ? ` (${product.guaranteeText})` : ''}` : product.guaranteeText,
    poids: product.weight,
    restriction_usage: product.usageRestriction,
    entretien: product.care,
    tableau_tailles: product.sizeTable?.rows.map((r) => ({ ligne: r.label, valeurs: r.values })) ?? null,
  }
}

/** Toutes les chaînes d'un objet (récursivement). */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'number') return [String(value)]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

/**
 * Nombres présents dans un texte, normalisés ("1 149,99" → 1149.99 ; "45,0" → 45).
 * Les espaces de milliers (normaux, insécables, fines) sont d'abord retirés.
 */
export function numbersIn(text: string): number[] {
  const compact = text.replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
  return (compact.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')))
}

/**
 * Renvoie les nombres de la réponse qui n'existent nulle part dans les sources.
 * "1" est toléré (« un seul geste », « 1 clic »).
 */
export function unknownNumbers(output: unknown, ...sources: unknown[]): number[] {
  const known = new Set(sources.flatMap(strings).flatMap(numbersIn))
  known.add(1)
  return [...new Set(strings(output).flatMap(numbersIn))].filter((n) => !known.has(n))
}
