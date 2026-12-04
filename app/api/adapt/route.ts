/**
 * POST /api/adapt  { slug, level }  →  AdaptResult (JSON)
 * Réécrit la description du produit pour le niveau choisi (débutant / intermédiaire / expert).
 * Sans clé API ou en cas d'erreur : texte de repli généré depuis le JSON (source: "repli").
 */
import { adaptDescription } from '@/lib/ai/adapt'
import { parseAiRequest } from '@/lib/ai/request'

export async function POST(request: Request) {
  const parsed = await parseAiRequest(request)
  if (parsed instanceof Response) return parsed
  const result = await adaptDescription(parsed.product, parsed.level)
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
}
