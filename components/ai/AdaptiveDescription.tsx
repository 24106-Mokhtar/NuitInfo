'use client'

/**
 * DESCRIPTION ADAPTATIVE
 * Le contenu de la page lui-même est réécrit selon le niveau choisi (pas un chatbot) :
 *  - débutant : bénéfices concrets, sans jargon ;
 *  - intermédiaire : les essentiels ;
 *  - expert : fiche technique structurée.
 * Affichage immédiat du texte de repli (calculé localement), remplacé par la version IA dès qu'elle arrive.
 */
import { useMemo } from 'react'
import { CheckCircle2, ChevronDown, Info } from 'lucide-react'
import { fallbackAdapt } from '@/lib/ai/fallback'
import { LEVELS, type AdaptResult, type ReaderLevel } from '@/lib/ai/types'

/** Nombre de rubriques techniques visibles d'emblée ; les suivantes sont repliées. */
const VISIBLE_SECTIONS = 4

type Section = AdaptResult['sections'][number]

/** Une rubrique de la fiche technique : liste de définitions libellé / valeur. */
function SectionCard({ section }: { section: Section }) {
  return (
    <div className="rounded-p border border-p-line p-4">
      <h4 className="font-tech text-sm font-semibold uppercase tracking-wider text-p-accent">{section.heading}</h4>
      <dl className="mt-2 divide-y divide-p-line text-sm">
        {section.items.map((item, i) => (
          <div key={`${item.label}-${i}`} className={item.label ? 'grid grid-cols-[minmax(7rem,40%)_1fr] gap-3 py-2' : 'py-2'}>
            {item.label && <dt className="font-semibold">{item.label}</dt>}
            <dd className={item.label ? '' : 'text-p-ink/90'}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
import { useSelection } from '@/components/blocks/SelectionContext'
import LevelSwitch from './LevelSwitch'
import SourceBadge from './SourceBadge'
import { useAiResource, useReaderLevel } from './useAi'

export default function AdaptiveDescription({ defaultLevel }: { defaultLevel: ReaderLevel }) {
  const { product } = useSelection()
  const { level, setLevel } = useReaderLevel(defaultLevel)
  const fallback = useMemo(() => fallbackAdapt(product, level), [product, level])
  const { data, loading, error } = useAiResource<AdaptResult>('/api/adapt', product.slug, level, fallback)
  const levelLabel = LEVELS.find((l) => l.id === level)?.label

  return (
    <section aria-labelledby="description-adaptee" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="description-adaptee" className="font-heading text-2xl font-bold sm:text-3xl">
            Description
          </h2>
          <p className="mt-1 text-sm text-p-muted">Le texte s’adapte à votre niveau de pratique.</p>
        </div>
        <LevelSwitch level={level} onChange={setLevel} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SourceBadge source={data.source} loading={loading} />
        {(data.notice || error) && (
          <p className="flex items-center gap-1.5 text-caption text-p-muted">
            <Info aria-hidden="true" className="size-3.5 shrink-0" />
            {error ? `${error} Texte de repli affiché.` : data.notice}
          </p>
        )}
      </div>

      {/* Annonce discrète pour les lecteurs d'écran quand le texte change */}
      <p aria-live="polite" className="sr-only">
        {loading ? '' : `Description adaptée au niveau ${levelLabel}.`}
      </p>

      <div aria-busy={loading} className="mt-5">
        <h3 className="font-heading text-xl font-bold">{data.title}</h3>
        <p className="mt-2 max-w-3xl leading-relaxed">{data.text}</p>

        {data.points.length > 0 && (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {data.points.map((p) => (
              <li key={`${p.label}-${p.text}`} className="flex gap-3 rounded-p bg-p-surface-2/70 p-4">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-p-accent" />
                <p>
                  <strong className="block first-letter:uppercase">{p.label}</strong>
                  <span className="text-p-ink/90">{p.text}</span>
                </p>
              </li>
            ))}
          </ul>
        )}

        {data.sections.length > 0 && (
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {data.sections.slice(0, VISIBLE_SECTIONS).map((s, i) => (
              <SectionCard key={`${s.heading}-${i}`} section={s} />
            ))}
          </div>
        )}
        {/* Fiche longue : le reste est replié pour garder la page lisible */}
        {data.sections.length > VISIBLE_SECTIONS && (
          <details className="group mt-5">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-p-line px-4 py-2 text-sm font-semibold hover:bg-p-surface-2 [&::-webkit-details-marker]:hidden">
              <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
              Voir toute la fiche ({data.sections.length - VISIBLE_SECTIONS} rubriques de plus)
            </summary>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {data.sections.slice(VISIBLE_SECTIONS).map((s, i) => (
                <SectionCard key={`${s.heading}-${i}`} section={s} />
              ))}
            </div>
          </details>
        )}
      </div>
    </section>
  )
}
