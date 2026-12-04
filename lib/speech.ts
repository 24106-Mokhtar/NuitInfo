/**
 * SYNTHÈSE VOCALE (window.speechSynthesis)
 * - Une fiche produit "enregistre" son texte (setSource) ; le bouton de la fiche
 *   et la barre d'accessibilité pilotent la même lecture.
 * - Le texte est découpé en phrases : Chrome coupe les énoncés trop longs (~15 s).
 * - Voix française choisie si disponible.
 */
export type SpeechStatus = 'idle' | 'playing' | 'paused'

export interface SpeechSource {
  id: string
  title: string
  text: string
}

export interface SpeechState {
  supported: boolean
  status: SpeechStatus
  source: SpeechSource | null
  /** Phrase en cours / nombre total (progression) */
  index: number
  total: number
  /** Message si le navigateur refuse ou interrompt la lecture */
  error: string | null
}

const SERVER_STATE: SpeechState = { supported: false, status: 'idle', source: null, index: 0, total: 0, error: null }

const ERRORS: Record<string, string> = {
  'not-allowed': 'Le navigateur a bloqué la lecture vocale. Réessayez en cliquant sur le bouton.',
  'synthesis-unavailable': 'Aucune voix de synthèse n’est disponible sur cet appareil.',
  'language-unavailable': 'Aucune voix française n’est disponible sur cet appareil.',
}

let state: SpeechState | null = null
let queue: string[] = []
let rate = 1
const listeners = new Set<() => void>()

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
}

function set(patch: Partial<SpeechState>) {
  state = { ...speechStore.getSnapshot(), ...patch }
  listeners.forEach((l) => l())
}

/** Découpe en phrases de taille raisonnable. */
export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?…:;])\s+/)
    .flatMap((s) => (s.length > 220 ? s.split(/(?<=,)\s+/) : [s]))
    .map((s) => s.trim())
    .filter(Boolean)
}

function frenchVoice(): SpeechSynthesisVoice | null {
  const voices = synth()?.getVoices() ?? []
  return voices.find((v) => v.lang === 'fr-FR') ?? voices.find((v) => v.lang.startsWith('fr')) ?? null
}

function speakFrom(index: number) {
  const s = synth()
  if (!s) return
  if (index >= queue.length) {
    set({ status: 'idle', index: 0 })
    return
  }
  const utterance = new SpeechSynthesisUtterance(queue[index])
  utterance.lang = 'fr-FR'
  utterance.rate = rate
  const voice = frenchVoice()
  if (voice) utterance.voice = voice
  utterance.onend = () => {
    // Ignore les fins provoquées par stop() (statut déjà repassé à "idle")
    if (speechStore.getSnapshot().status === 'idle') return
    set({ index: index + 1 })
    speakFrom(index + 1)
  }
  utterance.onerror = (e) => {
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
      set({ status: 'idle', index: 0, error: ERRORS[e.error] ?? 'La lecture vocale s’est interrompue.' })
    }
  }
  s.speak(utterance)
}

export const speechStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getSnapshot(): SpeechState {
    if (state === null) state = { ...SERVER_STATE, supported: synth() !== null }
    return state
  },
  getServerSnapshot(): SpeechState {
    return SERVER_STATE
  },
  setSource(source: SpeechSource) {
    if (speechStore.getSnapshot().source?.id === source.id) return
    speechStore.stop()
    set({ source })
  },
  clearSource(id: string) {
    if (speechStore.getSnapshot().source?.id !== id) return
    speechStore.stop()
    set({ source: null })
  },
  play(speechRate: number) {
    const s = synth()
    const { source, status } = speechStore.getSnapshot()
    if (!s || !source) return
    if (status === 'paused') {
      s.resume()
      set({ status: 'playing' })
      return
    }
    s.cancel()
    rate = speechRate
    queue = splitSentences(source.text)
    set({ status: 'playing', index: 0, total: queue.length, error: null })
    speakFrom(0)
  },
  pause() {
    const s = synth()
    if (!s || speechStore.getSnapshot().status !== 'playing') return
    s.pause()
    set({ status: 'paused' })
  },
  stop() {
    const s = synth()
    if (!s) return
    set({ status: 'idle', index: 0, error: null })
    s.cancel()
  },
}
