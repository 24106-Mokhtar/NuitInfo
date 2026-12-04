'use client'

/**
 * Bandeau affiché en lecture épurée : on sait que du contenu est masqué,
 * et on peut revenir à l'affichage complet en un clic.
 */
import { Eye, Leaf } from 'lucide-react'
import { prefsStore } from '@/lib/userPrefs'
import { usePrefs } from './hooks'

export default function CalmBanner() {
  const { calm } = usePrefs()
  if (!calm) return null
  return (
    <div role="status" className="border-b border-line bg-surface-2">
      <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
        <p className="flex items-center gap-2">
          <Leaf aria-hidden="true" className="size-4 text-accent" />
          <strong>Lecture épurée</strong> : contenus secondaires et animations masqués.
        </p>
        <button
          type="button"
          onClick={() => prefsStore.update({ calm: false })}
          className="inline-flex items-center gap-1.5 font-semibold text-accent underline underline-offset-4"
        >
          <Eye aria-hidden="true" className="size-4" /> Tout afficher
        </button>
      </div>
    </div>
  )
}
