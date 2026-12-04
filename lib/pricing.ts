/** Fonctions de prix utilisables côté serveur ET côté client. */
import type { Pack, ProductModel } from './types'

/** 12.99 -> "12,99 €" */
export function formatPrice(value: number): string {
  return value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

/**
 * Prix d'un lot.
 * - Lot officiel : prix du JSON.
 * - Lot simulé  : prix unitaire officiel x quantité x coefficient, arrondi en ",x9".
 */
export function packPrice(model: ProductModel, packQuantity: number, pack: Pack): number {
  if (pack.official) return model.price
  const unit = model.price / packQuantity
  const raw = unit * pack.quantity * pack.unitFactor
  return Math.round((Math.ceil(raw * 10) / 10 - 0.01) * 100) / 100
}
