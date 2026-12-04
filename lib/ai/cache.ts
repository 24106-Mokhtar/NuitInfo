/**
 * Petits outils serveur pour les routes IA :
 *  - cache mémoire par clé (produit + niveau + modèle), avec durée de vie ;
 *  - mutualisation des requêtes identiques en cours (un seul appel au LLM) ;
 *  - limitation de débit par adresse IP (protège la clé et le budget).
 * En mémoire = simple et suffisant pour une démo (remis à zéro au redémarrage).
 */
import 'server-only'

const TTL_MS = 6 * 60 * 60 * 1000 // 6 h
const MAX_ENTRIES = 300

const store = new Map<string, { value: unknown; expires: number }>()
const pending = new Map<string, Promise<unknown>>()

/** Renvoie la valeur en cache, sinon exécute `compute` (une seule fois même si plusieurs appels arrivent). */
export async function cached<T>(key: string, compute: () => Promise<{ value: T; cache: boolean }>): Promise<T> {
  const hit = store.get(key)
  if (hit && hit.expires > Date.now()) return hit.value as T

  const running = pending.get(key)
  if (running) return running as Promise<T>

  const promise = compute()
    .then(({ value, cache }) => {
      // On ne met en cache que les vraies réponses de l'IA (un repli doit pouvoir être retenté)
      if (cache) {
        if (store.size >= MAX_ENTRIES) store.delete(store.keys().next().value as string)
        store.set(key, { value, expires: Date.now() + TTL_MS })
      }
      return value
    })
    .finally(() => pending.delete(key))
  pending.set(key, promise)
  return promise
}

const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 60
const hits = new Map<string, number[]>()

/** true si l'adresse a dépassé 60 requêtes par minute. */
export function rateLimited(request: Request): boolean {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local'
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > MAX_PER_WINDOW
}
