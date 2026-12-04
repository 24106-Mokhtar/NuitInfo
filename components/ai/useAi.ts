'use client'

/**
 * Hooks côté navigateur pour l'IA contextuelle.
 * - useReaderLevel : niveau choisi (préférence enregistrée) ou, à défaut, celui du gabarit.
 * - useAiResource : appelle /api/adapt ou /api/reviews, garde les réponses en cache
 *   (changer de niveau puis revenir est instantané), annule les requêtes dépassées.
 *   Tant que la réponse n'est pas là, on affiche le texte de repli calculé localement.
 */
import { useEffect, useState } from 'react'
import { prefsStore } from '@/lib/userPrefs'
import type { ReaderLevel } from '@/lib/ai/types'
import { usePrefs } from '@/components/a11y/hooks'

export function useReaderLevel(defaultLevel: ReaderLevel) {
  const { readerLevel } = usePrefs()
  return {
    level: readerLevel ?? defaultLevel,
    chosen: readerLevel !== null,
    setLevel: (level: ReaderLevel) => prefsStore.update({ readerLevel: level }),
  }
}

const responses = new Map<string, unknown>()

interface Loaded<T> {
  key: string
  data: T
  error: string | null
}

export function useAiResource<T>(endpoint: '/api/adapt' | '/api/reviews', slug: string, level: ReaderLevel, fallback: T) {
  const key = `${endpoint}|${slug}|${level}`
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null)

  useEffect(() => {
    if (responses.has(key)) return
    const controller = new AbortController()
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, level }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = await res.json().catch(() => null)
        if (!res.ok) throw new Error((body as { error?: string } | null)?.error ?? `Erreur ${res.status}`)
        responses.set(key, body)
        setLoaded({ key, data: body as T, error: null })
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setLoaded({ key, data: fallback, error: e instanceof Error ? e.message : 'Service indisponible.' })
      })
    return () => controller.abort()
    // fallback est recalculé à chaque rendu : la clé suffit à décider d'un nouvel appel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, endpoint, slug, level])

  const cachedData = responses.get(key) as T | undefined
  const current = loaded?.key === key ? loaded : null
  return {
    data: cachedData ?? current?.data ?? fallback,
    loading: !cachedData && !current,
    error: current?.error ?? null,
  }
}
