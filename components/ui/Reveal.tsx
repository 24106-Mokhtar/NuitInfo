'use client'

/**
 * Apparition au défilement (Framer Motion) : fondu + montée.
 * Garde-fous (globals.css, classe .motion-safe-reveal) :
 * - sans JavaScript : contenu visible ;
 * - mouvement réduit / lecture épurée : contenu visible immédiatement, sans déplacement.
 */
import { motion } from 'motion/react'
import type { ReactNode } from 'react'

const TAGS = { div: motion.div, li: motion.li, section: motion.section, ul: motion.ul } as const

export default function Reveal({
  children,
  as = 'div',
  delay = 0,
  className = '',
  y = 32,
}: {
  children: ReactNode
  as?: keyof typeof TAGS
  /** Délai en millisecondes */
  delay?: number
  className?: string
  /** Distance de montée en pixels */
  y?: number
}) {
  const Tag = TAGS[as]
  return (
    <Tag
      className={`motion-safe-reveal ${className}`}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.7, delay: delay / 1000, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  )
}
