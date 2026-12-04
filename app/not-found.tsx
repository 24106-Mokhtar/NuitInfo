import Link from 'next/link'
import { ArrowLeft, Search } from 'lucide-react'
import { getSportsWithProducts } from '@/lib/catalog'

/** Page 404 « hors-jeu » : un tableau d'affichage de match, et des sorties de secours. */
export default function NotFound() {
  const sports = getSportsWithProducts()

  return (
    <section className="on-dark hero-glow text-white" aria-labelledby="titre-404">
      <div className="container-page flex flex-col items-center py-20 text-center sm:py-28">
        {/* Tableau d'affichage */}
        <div aria-hidden="true" className="flex items-center gap-4 rounded-2xl border-4 border-white/15 bg-night-950/80 px-6 py-4 font-tech shadow-pop">
          <div>
            <p className="text-caption uppercase tracking-widest text-white/60">Vous</p>
            <p className="text-6xl font-bold tabular-nums text-star sm:text-7xl">4</p>
          </div>
          <p className="text-4xl font-bold text-white/40">–</p>
          <div>
            <p className="text-caption uppercase tracking-widest text-white/60">Page</p>
            <p className="text-6xl font-bold tabular-nums text-electric sm:text-7xl">04</p>
          </div>
        </div>

        <p className="mt-8 rounded-full bg-star px-4 py-1 text-sm font-black uppercase tracking-widest text-night-900">
          Hors-jeu !
        </p>
        <h1 id="titre-404" className="mt-4 font-display text-h1 font-black">Cette page est sortie du terrain</h1>
        <p className="mt-3 max-w-md text-white/80">
          L&apos;arbitre a levé son drapeau : l&apos;adresse demandée n&apos;existe pas (ou plus). Reprenez le jeu ici :
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-star">
            <ArrowLeft aria-hidden="true" className="size-5" /> Retour à l&apos;accueil
          </Link>
          <Link href="/produits" className="btn btn-ghost">
            <Search aria-hidden="true" className="size-5" /> Parcourir le catalogue
          </Link>
        </div>

        <nav aria-label="Sports" className="mt-10">
          <ul className="flex flex-wrap justify-center gap-2">
            {sports.map(({ sport }) => (
              <li key={sport.slug}>
                <Link href={`/sports/${sport.slug}`} className="inline-block rounded-full border border-white/20 px-3 py-1 text-sm text-white/85 transition-colors hover:border-star hover:text-star">
                  {sport.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
