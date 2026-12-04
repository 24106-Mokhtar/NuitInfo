/** Icône (nom lucide-react) d'un produit, déduite de mots-clés de sa nature/catégorie (jamais du slug). */
import type { Product } from './types'

const ICONS: [RegExp, string][] = [
  [/montre/i, 'Watch'],
  [/kayak|canoë/i, 'Waves'],
  [/ballon|football/i, 'Goal'],
  [/vélo|velo|cycl/i, 'Bike'],
  [/tente|abri|camp/i, 'Tent'],
  [/chaussure|running/i, 'Footprints'],
  [/chaussette|t-shirt|textile/i, 'Shirt'],
  [/raquette|tennis|badminton/i, 'CircleDot'],
  [/haltère|fitness|tapis/i, 'Dumbbell'],
]

export function productIcon(product: Product): string {
  const text = `${product.nature} ${product.category}`
  return ICONS.find(([re]) => re.test(text))?.[1] ?? 'Medal'
}
