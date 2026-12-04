'use client'

/**
 * AVIS INTELLIGENTS
 * Thèmes (confort, solidité, taille…) avec pourcentage d'avis concernés,
 * points forts / points faibles, et avis mis en avant pour le niveau choisi.
 * Les pourcentages sont toujours calculés par notre code (jamais par le modèle).
 */
import { useMemo } from 'react'
import { Info, Minus, Quote, ThumbsDown, ThumbsUp } from 'lucide-react'
import { fallbackReviews } from '@/lib/ai/fallback'
import type { ReaderLevel, ReviewInsights, Sentiment } from '@/lib/ai/types'
import type { Review } from '@/lib/types'
import Stars from '@/components/ui/Stars'
import LevelSwitch from './LevelSwitch'
import SourceBadge from './SourceBadge'
import { useAiResource, useReaderLevel } from './useAi'

const SENTIMENT: Record<Sentiment, { label: string; icon: typeof ThumbsUp; bar: string }> = {
  positif: { label: 'plutôt positif', icon: ThumbsUp, bar: 'bg-p-accent' },
  mitige: { label: 'mitigé', icon: Minus, bar: 'bg-p-highlight' },
  negatif: { label: 'plutôt négatif', icon: ThumbsDown, bar: 'bg-[#b42318]' },
}

export default function SmartReviews({ slug, reviews, defaultLevel }: { slug: string; reviews: Review[]; defaultLevel: ReaderLevel }) {
  const { level, setLevel } = useReaderLevel(defaultLevel)
  const fallback = useMemo(() => fallbackReviews(reviews, level), [reviews, level])
  const { data, loading, error } = useAiResource<ReviewInsights>('/api/reviews', slug, level, fallback)

  return (
    <section aria-labelledby="avis-analyse" className="rounded-p border border-p-line bg-p-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="avis-analyse" className="font-heading text-xl font-bold">Ce que disent les avis</h3>
        <LevelSwitch level={level} onChange={setLevel} legend="Mettre en avant les avis utiles pour le niveau" compact />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SourceBadge source={data.source} loading={loading} />
        {(data.notice || error) && (
          <p className="flex items-center gap-1.5 text-caption text-p-muted">
            <Info aria-hidden="true" className="size-3.5 shrink-0" />
            {error ?? data.notice}
          </p>
        )}
      </div>

      <div aria-busy={loading} className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* Thèmes avec pourcentages */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-p-muted">Thèmes abordés</h4>
          {data.themes.length === 0 ? (
            <p className="mt-2 text-sm">Aucun thème identifié dans ces avis.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {data.themes.map((t) => {
                const s = SENTIMENT[t.sentiment]
                return (
                  <li key={t.id}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <s.icon aria-hidden="true" className="size-4" />
                        {t.label}
                        <span className="font-normal text-p-muted">({s.label})</span>
                      </span>
                      <span className="tabular-nums font-bold">{t.percent} %</span>
                    </div>
                    <div
                      role="meter"
                      aria-label={`${t.label} : ${t.percent} % des avis`}
                      aria-valuenow={t.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="mt-1 h-2 overflow-hidden rounded-full bg-p-line"
                    >
                      <div className={`h-full rounded-full ${s.bar} transition-[width] duration-500`} style={{ width: `${t.percent}%` }} />
                    </div>
                    {t.summary && <p className="mt-1 text-caption text-p-muted">{t.summary}</p>}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Points forts / points faibles */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-p-muted">
              <ThumbsUp aria-hidden="true" className="size-4" /> Points forts
            </h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {data.strengths.length ? data.strengths.map((s) => <li key={s}>{s}</li>) : <li>Aucun point fort net.</li>}
            </ul>
          </div>
          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-p-muted">
              <ThumbsDown aria-hidden="true" className="size-4" /> Points faibles
            </h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {data.weaknesses.length ? data.weaknesses.map((s) => <li key={s}>{s}</li>) : <li>Aucun point faible relevé dans ces avis.</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* Avis mis en avant pour le niveau */}
      {data.highlighted.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-bold uppercase tracking-wider text-p-muted">Les avis les plus utiles pour vous</h4>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {data.highlighted.map((h) => {
              const r = reviews[h.index]
              if (!r) return null
              return (
                <li key={h.index} className="rounded-p border-2 border-p-accent/40 bg-p-surface p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Stars rating={r.rating} />
                    <Quote aria-hidden="true" className="size-5 text-p-accent" />
                  </div>
                  <p className="mt-1 font-semibold">{r.title}</p>
                  <p className="mt-1 text-sm">{r.text}</p>
                  <p className="mt-2 text-caption text-p-muted">— {r.author}</p>
                  <p className="mt-3 border-t border-p-line pt-2 text-caption">
                    <strong>Pourquoi cet avis ?</strong> {h.reason}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
