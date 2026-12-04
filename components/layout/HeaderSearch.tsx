import { Search } from 'lucide-react'

/**
 * Recherche de l'en-tête : simple formulaire GET vers /produits?q=…
 * (fonctionne même sans JavaScript ; le catalogue lit "q" dans l'URL).
 */
export default function HeaderSearch({ id, className = '' }: { id: string; className?: string }) {
  return (
    <form action="/produits" role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Rechercher un produit
      </label>
      <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/70" />
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Rechercher : gourde, casque, kayak…"
        className="w-full rounded-full border border-white/10 bg-white/[0.06] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/60 transition-colors hover:border-white/20 focus:border-neon/60 focus:bg-white/10"
      />
    </form>
  )
}
