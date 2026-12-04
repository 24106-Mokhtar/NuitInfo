'use client'

/**
 * Configuration globale de Framer Motion (paquet « motion »).
 * Les animations de transformation sont coupées si le système demande moins
 * d'animations, si l'utilisateur l'a choisi, ou en lecture épurée.
 * (En complément, globals.css force les éléments .motion-safe-reveal à rester visibles.)
 */
import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { usePrefs, useSystemReducedMotion } from '@/components/a11y/hooks'

export function useReduceMotion(): boolean {
  const prefs = usePrefs()
  const system = useSystemReducedMotion()
  return system || prefs.reduceMotion || prefs.calm
}

export default function MotionProvider({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion()
  return <MotionConfig reducedMotion={reduce ? 'always' : 'never'}>{children}</MotionConfig>
}
