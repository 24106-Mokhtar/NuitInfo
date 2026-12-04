/**
 * IA CONTEXTUELLE – types partagés (navigateur + serveur).
 * Les réponses de /api/adapt et /api/reviews respectent ces formes ;
 * celles du LLM sont validées champ par champ avant d'être renvoyées.
 */
import type { ProfileId } from '@/lib/types'

export type ReaderLevel = 'debutant' | 'intermediaire' | 'expert'

export const LEVELS: { id: ReaderLevel; label: string; hint: string }[] = [
  { id: 'debutant', label: 'Débutant', hint: 'Bénéfices concrets, sans jargon' },
  { id: 'intermediaire', label: 'Intermédiaire', hint: 'Les essentiels, bien expliqués' },
  { id: 'expert', label: 'Expert', hint: 'Fiche technique détaillée' },
]

export function isLevel(value: unknown): value is ReaderLevel {
  return LEVELS.some((l) => l.id === value)
}

/** Niveau proposé par défaut : celui qui correspond au gabarit du produit. */
export function defaultLevelFor(profile: ProfileId): ReaderLevel {
  return profile === 'quick' ? 'debutant' : profile === 'mid' ? 'intermediaire' : 'expert'
}

/** "ia" = rédigé par le LLM ; "repli" = généré par notre code à partir du JSON. */
export type ContentSource = 'ia' | 'repli'

export interface AdaptResult {
  level: ReaderLevel
  title: string
  text: string
  points: { label: string; text: string }[]
  sections: { heading: string; items: { label: string; value: string }[] }[]
  source: ContentSource
  /** Explication affichée quand le texte de repli est utilisé (IA absente, erreur, garde-fou) */
  notice: string | null
}

export const REVIEW_THEMES = [
  { id: 'confort', label: 'Confort' },
  { id: 'solidite', label: 'Solidité & durabilité' },
  { id: 'taille', label: 'Taille & ajustement' },
  { id: 'prix', label: 'Rapport qualité-prix' },
  { id: 'usage', label: 'Facilité d’utilisation' },
  { id: 'performance', label: 'Performance' },
] as const

export type ThemeId = (typeof REVIEW_THEMES)[number]['id']
export type Sentiment = 'positif' | 'mitige' | 'negatif'

export interface ReviewInsights {
  level: ReaderLevel
  total: number
  themes: {
    id: ThemeId
    label: string
    /** Nombre et pourcentage d'avis qui en parlent : toujours calculés par notre code */
    count: number
    percent: number
    sentiment: Sentiment
    summary: string
    reviewIndexes: number[]
  }[]
  strengths: string[]
  weaknesses: string[]
  /** Avis mis en avant pour le niveau choisi */
  highlighted: { index: number; reason: string }[]
  source: ContentSource
  notice: string | null
}
