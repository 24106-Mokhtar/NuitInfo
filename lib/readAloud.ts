/**
 * Texte lu par la synthèse vocale pour une fiche produit.
 * Construit uniquement à partir des données du produit (aucun ajout).
 */
import { formatPrice } from './pricing'
import type { Product } from './types'

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const sentence = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`)

export function readingText(product: Product): string {
  const model = product.models[0]
  const parts: string[] = [sentence(`${product.title}, marque ${product.brand}`)]

  if (model) parts.push(sentence(`Prix : ${formatPrice(model.price)}`))
  if (product.rating !== null) {
    parts.push(sentence(`Note moyenne : ${product.rating.toFixed(1).replace('.', ',')} sur 5, d'après ${product.reviewCount} avis`))
  }
  if (product.catchline) parts.push(sentence(plain(product.catchline)))
  if (product.designedFor) parts.push(sentence(`Conçu pour : ${plain(product.designedFor)}`))
  if (product.benefits.length) {
    parts.push('Les atouts.', ...product.benefits.map((b) => sentence(`${b.label} : ${b.value}`)))
  }
  const sizes = model?.sizes.filter((s) => s.available).map((s) => s.label) ?? []
  if (sizes.length > 1) parts.push(sentence(`Tailles disponibles : ${sizes.join(', ')}`))
  if (product.features.length) {
    parts.push('En détail.', ...product.features.slice(0, 4).map((f) => sentence(`${f.title.toLowerCase()} : ${plain(f.text)}`)))
  }
  if (product.guaranteeYears !== null) parts.push(sentence(`Garantie : ${product.guaranteeYears} ans`))
  return parts.join(' ')
}
