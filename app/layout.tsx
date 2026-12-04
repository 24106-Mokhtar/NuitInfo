import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import { CartProvider } from '@/components/cart/CartContext'
import CartDrawer from '@/components/cart/CartDrawer'
import Toaster from '@/components/cart/Toaster'
import CalmBanner from '@/components/a11y/CalmBanner'
import MotionProvider from '@/components/motion/MotionProvider'
import { PREFS_SCRIPT } from '@/lib/userPrefs'
import './globals.css'

// Trois "voix" typographiques :
//  - Inter : texte courant, très lisible
//  - Bricolage Grotesque : grands titres serrés et énergiques
//  - JetBrains Mono : chiffres et tableaux du gabarit "Technique" (look laboratoire)
const inter = Inter({ variable: '--nf-body', subsets: ['latin'] })
const bricolage = Bricolage_Grotesque({ variable: '--nf-display', subsets: ['latin'], weight: ['500', '600', '700', '800'] })
const mono = JetBrains_Mono({ variable: '--nf-mono', subsets: ['latin'], weight: ['400', '500', '700'] })
// Police adaptée à la dyslexie (OpenDyslexic, licence OFL), téléchargée seulement si l'option est activée
const openDyslexic = localFont({
  variable: '--nf-dys',
  preload: false,
  display: 'swap',
  src: [
    { path: '../node_modules/@fontsource/opendyslexic/files/opendyslexic-latin-400-normal.woff2', weight: '400' },
    { path: '../node_modules/@fontsource/opendyslexic/files/opendyslexic-latin-700-normal.woff2', weight: '700' },
  ],
})

const SITE_DESCRIPTION =
  "Caméléo, la fiche produit qui s'adapte à vous : chaque fiche d'équipement sportif change de forme selon ses données, puis selon votre niveau et vos besoins d'accessibilité."

export const metadata: Metadata = {
  title: {
    default: "Caméléo · La fiche produit qui s'adapte à vous.",
    template: '%s · Caméléo',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'Caméléo',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: 'Caméléo',
    title: "Caméléo · La fiche produit qui s'adapte à vous.",
    description: SITE_DESCRIPTION,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#070b14' },
    { media: '(prefers-color-scheme: dark)', color: '#070b14' },
  ],
}

/**
 * Appliqué AVANT l'affichage pour éviter le "flash" de mauvais thème :
 * - thème choisi (localStorage), sinon le mode sombre « Stade de nuit » (mode par défaut) ;
 * - classe "js" : les animations d'apparition ne masquent le contenu que si JS tourne.
 */
const themeScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=localStorage.getItem('theme');d.dataset.theme=t==='light'?'light':'dark'}catch(e){}})()`

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="fr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${bricolage.variable} ${mono.variable} ${openDyslexic.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Préférences d'accessibilité appliquées avant l'affichage (taille, police, lecture épurée…) */}
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <MotionProvider>
        <CartProvider>
          <a href="#contenu" className="skip-link">
            Aller au contenu
          </a>
          <SiteHeader />
          <CalmBanner />
          <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <SiteFooter />
          <CartDrawer />
          <Toaster />
        </CartProvider>
        </MotionProvider>
      </body>
    </html>
  )
}
