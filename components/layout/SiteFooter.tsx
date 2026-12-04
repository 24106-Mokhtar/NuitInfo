import Link from 'next/link'
import { Info } from 'lucide-react'
import { getSportsWithProducts } from '@/lib/catalog'
import { COMPLEXITY_OPTIONS } from '@/lib/catalogFilters'
import Logo from './Logo'

/** Pied de page : sports, catalogue par gabarit, projet, mention des données simulées. */
export default function SiteFooter() {
  const sports = getSportsWithProducts()
  const link = 'text-white/80 underline-offset-4 transition-colors hover:text-star hover:underline'

  return (
    <footer className="on-dark relative bg-night-950 text-sm text-white before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-neon/50 before:to-transparent">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-white/75">
            La fiche produit qui s&apos;adapte à vous : chaque fiche change de forme selon le produit, puis selon votre niveau
            et vos besoins de lecture.
          </p>
        </div>

        <nav aria-labelledby="footer-sports">
          <h2 id="footer-sports" className="mb-3 font-display text-base font-bold text-star">Sports</h2>
          <ul className="space-y-2">
            {sports.map(({ sport }) => (
              <li key={sport.slug}><Link href={`/sports/${sport.slug}`} className={link}>{sport.label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-catalogue">
          <h2 id="footer-catalogue" className="mb-3 font-display text-base font-bold text-star">Catalogue</h2>
          <ul className="space-y-2">
            <li><Link href="/produits" className={link}>Tous les produits</Link></li>
            {COMPLEXITY_OPTIONS.map((o) => (
              <li key={o.value}><Link href={`/produits?complexite=${o.value}`} className={link}>Produits « {o.label.toLowerCase()} »</Link></li>
            ))}
            <li><Link href="/produits?tri=note" className={link}>Les mieux notés</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 font-display text-base font-bold text-star">À propos des données</h2>
          <p className="flex gap-2 text-white/75">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-star" />
            <span>
              Noms, prix, notes et photos relevés sur decathlon.fr. Textes détaillés, avis, lots, services d&apos;atelier et
              reprise sont <strong className="text-white">simulés</strong> pour la démonstration et signalés comme tels.
              Aucun paiement réel.
            </span>
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-1 py-5 text-caption text-white/70 sm:flex-row sm:justify-between sm:gap-6">
          <p>© 2026 Caméléo · Projet étudiant non commercial</p>
          <p>Projet réalisé pour la Nuit de l&apos;Info 2026 · Défi Decathlon « Description Produit Caméléon »</p>
        </div>
      </div>
    </footer>
  )
}
