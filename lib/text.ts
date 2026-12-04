/**
 * Découpe tous les textes officiels d'un produit en petits extraits ("snippets")
 * avec leur source. Sert à JUSTIFIER chaque recommandation par une citation
 * réelle de la fiche, au lieu d'inventer.
 */
import type { Product } from './types'

export interface Snippet {
  source: string
  text: string
}

export function productSnippets(product: Product): Snippet[] {
  const out: Snippet[] = []
  const push = (source: string, text: string | null | undefined) => {
    if (!text) return
    for (const line of text.split(/\n|(?<=\.)\s+/)) {
      const t = line.replace(/^[-•]\s*/, '').trim()
      if (t.length > 3) out.push({ source, text: t })
    }
  }

  push('Accroche', product.catchline)
  push('Conçu pour', product.designedFor)
  for (const b of product.benefits) push(b.label, b.value)
  for (const f of product.features) push(f.title, f.text)
  for (const a of product.attributes) push(a.label, `${a.label} : ${a.value}`)
  for (const c of product.care) push('Entretien', c)
  push('Rangement', product.storage)
  push('Restriction', product.usageRestriction)
  return out
}

/** Premier extrait qui correspond à l'expression régulière. */
export function findSnippet(snippets: Snippet[], pattern: RegExp): Snippet | undefined {
  return snippets.find((s) => pattern.test(s.text))
}

/** Raccourcit une citation trop longue. */
export function shorten(text: string, max = 140): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`
}
