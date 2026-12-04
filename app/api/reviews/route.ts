/**
 * POST /api/reviews  { slug, level }  →  ReviewInsights (JSON)
 * Regroupe les avis par thème, résume points forts / points faibles,
 * et met en avant les avis utiles pour le niveau choisi.
 * Sans clé API ou en cas d'erreur : classement par mots-clés (source: "repli").
 */
import { analyzeReviews } from '@/lib/ai/reviews'
import { parseAiRequest } from '@/lib/ai/request'

export async function POST(request: Request) {
  const parsed = await parseAiRequest(request)
  if (parsed instanceof Response) return parsed
  const result = await analyzeReviews(parsed.product, parsed.level)
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
}
