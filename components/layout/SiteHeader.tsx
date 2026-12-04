import Link from 'next/link'
import { getSportsWithProducts } from '@/lib/catalog'
import Logo from './Logo'
import NavLink from './NavLink'
import HeaderSearch from './HeaderSearch'
import ThemeToggle from './ThemeToggle'
import CartButton from './CartButton'
import MobileMenu from './MobileMenu'
import HeaderShell from './HeaderShell'
import A11yToolbar from '@/components/a11y/A11yToolbar'

/**
 * En-tête « Stade de nuit » : barre en verre floue et collante (se densifie au défilement).
 * Ligne 1 : logo, recherche, accessibilité, thème, panier (+ burger sur mobile).
 * Ligne 2 (ordinateur) : menu des sports en pastilles.
 */
export default function SiteHeader() {
  const sports = getSportsWithProducts().map(({ sport, count }) => ({ slug: sport.slug, label: sport.label, count }))

  return (
    <HeaderShell>
      <div className="container-page relative flex h-16 items-center gap-3">
        <Link href="/" className="min-w-0 shrink rounded-lg">
          <Logo />
          <span className="sr-only"> : retour à l&apos;accueil</span>
        </Link>

        <HeaderSearch id="recherche-entete" className="mx-auto hidden w-full max-w-md md:block" />

        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1 md:ml-0">
          <A11yToolbar />
          <ThemeToggle />
          <CartButton />
          <MobileMenu sports={sports} />
        </div>
      </div>

      <nav aria-label="Navigation par sport" className="hidden border-t border-white/[0.06] lg:block">
        <ul className="container-page no-scrollbar flex items-center gap-1 overflow-x-auto py-2">
          <li><NavLink href="/produits">Tout le catalogue</NavLink></li>
          <li aria-hidden="true" className="mx-2 h-4 w-px bg-white/15" />
          {sports.map((s) => (
            <li key={s.slug}>
              <NavLink href={`/sports/${s.slug}`}>{s.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </HeaderShell>
  )
}
