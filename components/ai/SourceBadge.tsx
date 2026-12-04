/** Indique l'origine du texte affiché : IA (vérifiée) ou génération automatique sans IA. */
import { Cpu, Sparkles } from 'lucide-react'
import type { ContentSource } from '@/lib/ai/types'

export default function SourceBadge({ source, loading }: { source: ContentSource; loading: boolean }) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-p-surface-2 px-3 py-1 text-caption font-semibold">
        <Sparkles aria-hidden="true" className="size-3.5 animate-pulse text-p-accent" />
        L’IA adapte le contenu…
      </span>
    )
  }
  return source === 'ia' ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-p-surface-2 px-3 py-1 text-caption font-semibold">
      <Sparkles aria-hidden="true" className="size-3.5 text-p-accent" />
      Rédigé par l’IA à partir de la fiche · chiffres vérifiés
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-p-surface-2 px-3 py-1 text-caption font-semibold">
      <Cpu aria-hidden="true" className="size-3.5 text-p-accent" />
      Généré automatiquement depuis les données (sans IA)
    </span>
  )
}
