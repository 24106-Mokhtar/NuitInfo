'use client'

import { useSyncExternalStore } from 'react'
import { prefsStore, type UserPrefs } from '@/lib/userPrefs'
import { speechStore, type SpeechState } from '@/lib/speech'

/** Préférences d'accessibilité courantes (mises à jour en direct). */
export function usePrefs(): UserPrefs {
  return useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot, prefsStore.getServerSnapshot)
}

/** État de la synthèse vocale. */
export function useSpeech(): SpeechState {
  return useSyncExternalStore(speechStore.subscribe, speechStore.getSnapshot, speechStore.getServerSnapshot)
}

const subscribeMotion = (cb: () => void) => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** Le système demande-t-il moins d'animations ? */
export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => matchMedia('(prefers-reduced-motion: reduce)').matches, () => false)
}
