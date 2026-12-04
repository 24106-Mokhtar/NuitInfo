/**
 * Lecture et validation des requêtes des routes IA.
 * Le navigateur n'envoie que { slug, level } : les données produit sont
 * relues côté serveur (on ne fait jamais confiance à un contenu envoyé par le client).
 */
import 'server-only'
import { getProduct } from '@/lib/products'
import type { Product } from '@/lib/types'
import { rateLimited } from './cache'
import { isLevel, type ReaderLevel } from './types'

const error = (status: number, message: string) => Response.json({ error: message }, { status })

export async function parseAiRequest(request: Request): Promise<{ product: Product; level: ReaderLevel } | Response> {
  if (rateLimited(request)) return error(429, 'Trop de demandes : réessayez dans une minute.')

  const raw = await request.text()
  if (raw.length > 500) return error(413, 'Requête trop volumineuse.')
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return error(400, 'JSON attendu.')
  }

  const { slug, level } = (body ?? {}) as { slug?: unknown; level?: unknown }
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,80}$/.test(slug)) return error(400, 'Produit invalide.')
  if (!isLevel(level)) return error(400, 'Niveau invalide (debutant, intermediaire ou expert).')

  const product = getProduct(slug)
  if (!product) return error(404, 'Produit introuvable.')
  return { product, level }
}
