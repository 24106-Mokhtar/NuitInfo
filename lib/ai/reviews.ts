/**
 * ANALYSE DES AVIS PAR THÈME (serveur)
 * Le LLM classe les avis par thème, résume points forts / points faibles et
 * choisit les avis utiles pour le niveau du lecteur.
 * Ce que l'on NE délègue PAS au modèle : les comptes et pourcentages (calculés ici),
 * et la validité des références (chaque numéro d'avis est vérifié).
 * Les avis sont du texte d'utilisateurs : ils sont transmis comme données, jamais comme consignes.
 */
import 'server-only'
import type { Product } from '@/lib/types'
import { cached } from './cache'
import { productFacts, unknownNumbers } from './facts'
import { fallbackReviews } from './fallback'
import { completeJson, llmConfig, LLMError } from './llm'
import { SYSTEM_RULES } from './adapt'
import { REVIEW_THEMES, type ReaderLevel, type ReviewInsights, type Sentiment, type ThemeId } from './types'

const LEVEL_FOCUS: Record<ReaderLevel, string> = {
  debutant: 'un DÉBUTANT : privilégie les avis sur la taille, la facilité d’utilisation et le confort',
  intermediaire: 'un pratiquant INTERMÉDIAIRE : privilégie les avis sur le rapport qualité-prix, le confort et la durabilité',
  expert: 'un EXPERT : privilégie les avis sur la performance, la solidité et les détails techniques',
}

const SENTIMENTS: Sentiment[] = ['positif', 'mitige', 'negatif']

export async function analyzeReviews(product: Product, level: ReaderLevel): Promise<ReviewInsights> {
  const reviews = product.reviews
  const config = llmConfig()
  if (!config) return fallbackReviews(reviews, level, 'IA non configurée : avis classés par mots-clés.')
  if (reviews.length === 0) return fallbackReviews(reviews, level)

  return cached(`reviews:${product.slug}:${level}:${config.model}`, async () => {
    const data = reviews.map((r, id) => ({ id, note: r.rating, titre: r.title, texte: r.text }))
    try {
      const raw = (await completeJson(
        SYSTEM_RULES,
        `Analyse les avis clients ci-dessous pour ${LEVEL_FOCUS[level]}.
Thèmes autorisés (utilise uniquement ces identifiants) : ${REVIEW_THEMES.map((t) => `${t.id} (${t.label})`).join(', ')}.
Un avis peut relever de plusieurs thèmes. Ne cite que des thèmes réellement abordés.
Format JSON attendu :
{"themes": [{"id": "confort", "reviewIds": [0, 2], "sentiment": "positif|mitige|negatif", "summary": "résumé en une phrase"}],
 "strengths": ["point fort"], "weaknesses": ["point faible (tableau vide s'il n'y en a pas)"],
 "highlighted": [{"id": 1, "reason": "pourquoi cet avis est utile pour ce lecteur"}]}

<donnees>
${JSON.stringify({ produit: product.title, avis: data })}
</donnees>`,
      )) as Record<string, unknown> | null

      const validIds = (v: unknown) =>
        (Array.isArray(v) ? v : []).filter((n): n is number => Number.isInteger(n) && n >= 0 && n < reviews.length)
      const text = (v: unknown, max = 220) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)

      const themes = (Array.isArray(raw?.themes) ? raw.themes : [])
        .map((t: Record<string, unknown>): ReviewInsights['themes'][number] | null => {
          const meta = REVIEW_THEMES.find((x) => x.id === t?.id)
          const reviewIndexes = [...new Set(validIds(t?.reviewIds))]
          if (!meta || !reviewIndexes.length) return null
          return {
            id: meta.id as ThemeId,
            label: meta.label,
            count: reviewIndexes.length,
            percent: Math.round((reviewIndexes.length / reviews.length) * 100),
            sentiment: SENTIMENTS.includes(t.sentiment as Sentiment) ? (t.sentiment as Sentiment) : 'mitige',
            summary: text(t.summary) ?? '',
            reviewIndexes,
          }
        })
        .filter((t): t is ReviewInsights['themes'][number] => t !== null)
        .sort((a, b) => b.count - a.count)

      const strengths = (Array.isArray(raw?.strengths) ? raw.strengths : []).map((s) => text(s)).filter((s): s is string => Boolean(s)).slice(0, 5)
      const weaknesses = (Array.isArray(raw?.weaknesses) ? raw.weaknesses : []).map((s) => text(s)).filter((s): s is string => Boolean(s)).slice(0, 5)
      const highlighted = (Array.isArray(raw?.highlighted) ? raw.highlighted : [])
        .map((h: Record<string, unknown>) => (validIds([h?.id]).length && text(h?.reason) ? { index: h.id as number, reason: text(h.reason)! } : null))
        .filter((h): h is { index: number; reason: string } => h !== null)
        .slice(0, 2)

      if (!themes.length) return { value: fallbackReviews(reviews, level, 'Réponse de l’IA inexploitable : avis classés par mots-clés.'), cache: false }

      const output = { themes: themes.map((t) => t.summary), strengths, weaknesses, highlighted: highlighted.map((h) => h.reason) }
      const invented = unknownNumbers(output, data, productFacts(product))
      if (invented.length) {
        return { value: fallbackReviews(reviews, level, `L’IA a cité une valeur absente des avis (${invented.slice(0, 3).join(', ')}) : réponse écartée.`), cache: false }
      }

      return { value: { level, total: reviews.length, themes, strengths, weaknesses, highlighted, source: 'ia' as const, notice: null }, cache: true }
    } catch (e) {
      const reason = e instanceof LLMError ? e.message : 'Erreur inattendue.'
      console.warn(`[reviews] ${product.slug}/${level} : ${reason}`)
      return { value: fallbackReviews(reviews, level, `${reason} Avis classés par mots-clés.`), cache: false }
    }
  })
}
