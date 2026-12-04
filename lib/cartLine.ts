/**
 * Construction d'une ligne de panier, partagée par la carte (ajout rapide)
 * et par la fiche produit : même clé = mêmes articles regroupés.
 */
export function cartKey(slug: string, modelId: string, size: string | null, packQuantity: number): string {
  return [slug, modelId, size ?? '', packQuantity].join('|')
}

export function cartVariant(colorLabel: string, size: string | null, packQuantity: number): string {
  return [colorLabel, size && `taille ${size}`, packQuantity > 1 && `lot de ${packQuantity}`].filter(Boolean).join(' · ')
}
