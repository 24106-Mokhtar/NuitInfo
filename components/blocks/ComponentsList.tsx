/**
 * Composants et technologies : chaque bloc "functionality" du JSON,
 * affiché en accordéons animés (moins de surcharge visuelle).
 * <details> natif : clavier et lecteurs d'écran gérés par le navigateur.
 */
import { ChevronDown } from 'lucide-react'
import type { Feature } from '@/lib/types'

export default function ComponentsList({ features, openFirst = true }: { features: Feature[]; openFirst?: boolean }) {
  return (
    <div className="divide-y divide-p-line">
      {features.map((f, i) => (
        <details key={f.title} open={openFirst && i === 0} className="accordion group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md py-4 font-heading text-lg font-semibold transition-colors hover:text-p-accent [&::-webkit-details-marker]:hidden">
            {f.title}
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-p-surface-2 text-p-accent transition-transform duration-300 group-open:rotate-180"
            >
              <ChevronDown className="size-4" />
            </span>
          </summary>
          <p className="whitespace-pre-line pb-5 leading-relaxed text-p-ink/90">{f.text}</p>
        </details>
      ))}
    </div>
  )
}
