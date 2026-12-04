'use client'

/**
 * Transition entre les pages : fondu + légère montée.
 * Jouée seulement lors des navigations internes : au premier chargement la page
 * s'affiche directement (meilleur temps d'affichage, rien de masqué sans JavaScript).
 */
import { motion } from 'motion/react'
import { useEffect, type ReactNode } from 'react'

let firstPageShown = false

export default function PageTransition({ children }: { children: ReactNode }) {
  const animate = firstPageShown
  useEffect(() => {
    firstPageShown = true
  }, [])
  return (
    <motion.div
      className="motion-safe-reveal"
      initial={animate ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
