/**
 * PRÉFÉRENCES D'ACCESSIBILITÉ (côté navigateur)
 * - sauvegardées dans localStorage (try/catch : navigation privée, quota…) ;
 * - appliquées sous forme d'attributs sur <html>, lus par le CSS (globals.css, section 10) ;
 * - appliquées AVANT l'affichage par PREFS_SCRIPT (app/layout.tsx) : pas de "flash".
 */
import { isLevel, type ReaderLevel } from './ai/types'

export type LineSpacing = 'normal' | 'large' | 'xl'

export interface UserPrefs {
  /** Lecture épurée : masque le secondaire, supprime animations et décors */
  calm: boolean
  /** Réduire les animations (en plus de prefers-reduced-motion du système) */
  reduceMotion: boolean
  /** Taille du texte : 0 = 100 %, puis +12,5 % par cran */
  fontStep: number
  lineSpacing: LineSpacing
  /** Police OpenDyslexic + espacements élargis */
  dyslexia: boolean
  /** Vitesse de la synthèse vocale */
  speechRate: number
  /** Niveau de lecture choisi (IA) ; null = celui du gabarit du produit */
  readerLevel: ReaderLevel | null
}

export const DEFAULT_PREFS: UserPrefs = {
  calm: false,
  reduceMotion: false,
  fontStep: 0,
  lineSpacing: 'normal',
  dyslexia: false,
  speechRate: 1,
  readerLevel: null,
}

export const FONT_STEPS = [100, 112.5, 125, 137.5, 150] as const
export const SPEECH_RATES = [0.8, 1, 1.2] as const
const STORAGE_KEY = 'cameleo-a11y'

/** Valide une valeur lue dans localStorage (elle a pu être modifiée à la main). */
function sanitize(raw: unknown): UserPrefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<UserPrefs>
  return {
    calm: p.calm === true,
    reduceMotion: p.reduceMotion === true,
    fontStep: Number.isInteger(p.fontStep) && p.fontStep! >= 0 && p.fontStep! < FONT_STEPS.length ? p.fontStep! : 0,
    lineSpacing: p.lineSpacing === 'large' || p.lineSpacing === 'xl' ? p.lineSpacing : 'normal',
    dyslexia: p.dyslexia === true,
    speechRate: SPEECH_RATES.includes(p.speechRate as (typeof SPEECH_RATES)[number]) ? p.speechRate! : 1,
    readerLevel: isLevel(p.readerLevel) ? p.readerLevel : null,
  }
}

/** Traduit les préférences en attributs sur <html>. */
function apply(prefs: UserPrefs) {
  const d = document.documentElement.dataset
  const set = (key: string, value: string | null) => {
    if (value === null) delete d[key]
    else d[key] = value
  }
  set('calm', prefs.calm ? '' : null)
  set('motion', prefs.calm || prefs.reduceMotion ? 'reduce' : null)
  set('fontStep', prefs.fontStep ? String(prefs.fontStep) : null)
  set('line', prefs.lineSpacing === 'normal' ? null : prefs.lineSpacing)
  set('dyslexia', prefs.dyslexia ? '' : null)
}

let current: UserPrefs | null = null
const listeners = new Set<() => void>()

function load(): UserPrefs {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'))
  } catch {
    return DEFAULT_PREFS
  }
}

export const prefsStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        current = load()
        apply(current)
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  },
  getSnapshot(): UserPrefs {
    if (current === null) current = load()
    return current
  },
  getServerSnapshot(): UserPrefs {
    return DEFAULT_PREFS
  },
  update(patch: Partial<UserPrefs>) {
    current = sanitize({ ...prefsStore.getSnapshot(), ...patch })
    apply(current)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
    } catch {
      // stockage indisponible : préférences valables pour cette visite
    }
    listeners.forEach((l) => l())
  },
  reset() {
    prefsStore.update(DEFAULT_PREFS)
  },
}

/** Faut-il éviter les animations déclenchées en JS (défilement doux…) ? */
export function prefersReducedMotion(): boolean {
  return document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Script exécuté avant l'affichage (inséré tel quel dans <head>).
 * Reprend la logique de apply() en version autonome, sans dépendance.
 */
export const PREFS_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'{}'),d=document.documentElement.dataset;if(p.calm===true)d.calm='';if(p.calm===true||p.reduceMotion===true)d.motion='reduce';if(Number.isInteger(p.fontStep)&&p.fontStep>0&&p.fontStep<${FONT_STEPS.length})d.fontStep=String(p.fontStep);if(p.lineSpacing==='large'||p.lineSpacing==='xl')d.line=p.lineSpacing;if(p.dyslexia===true)d.dyslexia=''}catch(e){}})()`
