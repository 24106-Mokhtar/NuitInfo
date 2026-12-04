'use client'

/**
 * Commandes de lecture vocale : Écouter / Pause / Reprendre + Arrêter.
 * Utilisé dans l'en-tête des fiches et dans la barre d'accessibilité.
 */
import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { speechStore } from '@/lib/speech'
import { usePrefs, useSpeech } from './hooks'

export default function ReadAloudButton({ variant = 'product' }: { variant?: 'product' | 'toolbar' }) {
  const speech = useSpeech()
  const { speechRate } = usePrefs()

  if (!speech.supported) {
    return variant === 'toolbar' ? <p className="text-sm text-muted">La lecture vocale n&apos;est pas disponible dans ce navigateur.</p> : null
  }
  if (!speech.source) {
    return variant === 'toolbar' ? <p className="text-sm text-muted">Ouvrez une fiche produit pour l&apos;écouter.</p> : null
  }

  const playing = speech.status === 'playing'
  const label = playing ? 'Mettre en pause' : speech.status === 'paused' ? 'Reprendre la lecture' : 'Écouter la fiche'
  const base =
    variant === 'product'
      ? 'inline-flex items-center gap-2 rounded-full border-2 border-p-line bg-p-surface px-4 py-2 text-sm font-semibold text-p-ink transition-colors hover:border-p-accent'
      : 'inline-flex items-center gap-2 rounded-full border-2 border-line bg-surface px-4 py-2 text-sm font-semibold transition-colors hover:border-accent'

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => (playing ? speechStore.pause() : speechStore.play(speechRate))}
        aria-label={`${label} : ${speech.source.title}`}
        className={base}
      >
        {playing ? <Pause aria-hidden="true" className="size-4" /> : speech.status === 'paused' ? <Play aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
        {label}
      </button>
      {speech.status !== 'idle' && (
        <button type="button" onClick={() => speechStore.stop()} aria-label="Arrêter la lecture" className={base}>
          <Square aria-hidden="true" className="size-3.5 fill-current" />
          <span className="sr-only sm:not-sr-only">Arrêter</span>
        </button>
      )}
      <p aria-live="polite" className="sr-only">
        {speech.status === 'playing' ? 'Lecture en cours' : speech.status === 'paused' ? 'Lecture en pause' : ''}
      </p>
      {speech.error && (
        <p role="alert" className="basis-full text-sm font-semibold">
          {speech.error}
        </p>
      )}
      {speech.status !== 'idle' && speech.total > 0 && (
        <span aria-hidden="true" className="text-caption tabular-nums">
          {Math.min(speech.index + 1, speech.total)}/{speech.total}
        </span>
      )}
    </div>
  )
}
