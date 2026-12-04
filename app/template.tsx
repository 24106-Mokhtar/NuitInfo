/**
 * Transition de page : le template est remonté à chaque navigation,
 * l'animation (Framer Motion) rejoue donc à chaque changement de page.
 */
import PageTransition from '@/components/motion/PageTransition'

export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}
