'use client'

/**
 * NAVIGATEUR DE CATALOGUE
 * Recherche, filtres (sport en pastilles horizontales ; catégorie, prix, complexité
 * dans le panneau latéral en verre) et tri.
 * L'URL est la source de vérité : chaque changement met à jour ?q=…&sport=… (history.replaceState),
 * donc un lien filtré se partage et survit au rechargement (remplacement, pas d'empilement
 * dans l'historique à chaque frappe).
 */
import { useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArrowUpDown, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import {
  applyFilters,
  COMPLEXITY_OPTIONS,
  filtersToQuery,
  parseFilters,
  SORT_OPTIONS,
  type Filters,
  type ProductSummary,
  type SortValue,
} from '@/lib/catalogFilters'
import ProductGrid from './ProductGrid'

interface SportOption {
  slug: string
  label: string
}

const field =
  'w-full rounded-xl border border-line-strong bg-white/[0.04] px-3.5 py-2.5 text-ink transition-colors hover:border-muted focus:border-accent'

/** Pastille de filtre (sport) : bouton à bascule */
const pill = (on: boolean) =>
  `inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300 ${
    on
      ? 'border-transparent bg-neon text-night-950 shadow-[0_0_28px_-6px_rgb(198_255_61/0.75)]'
      : 'border-line bg-white/[0.04] text-ink hover:border-line-strong hover:bg-white/[0.08]'
  }`

export default function ProductBrowser({ items, sports }: { items: ProductSummary[]; sports: SportOption[] }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filters = useMemo(() => parseFilters(new URLSearchParams(searchParams.toString())), [searchParams])
  const results = useMemo(() => applyFilters(items, filters), [items, filters])
  const [panelOpen, setPanelOpen] = useState(false)

  // Valeur locale du champ de recherche (frappe fluide) ; resynchronisée si l'URL change
  // ailleurs (ex. recherche lancée depuis l'en-tête).
  const [query, setQuery] = useState(filters.q)
  const [urlQuery, setUrlQuery] = useState(filters.q)
  if (filters.q !== urlQuery) {
    setUrlQuery(filters.q)
    setQuery(filters.q)
  }

  // Catégories proposées : celles du sport choisi (ou toutes)
  const categories = useMemo(
    () => [...new Set(items.filter((p) => !filters.sport || p.sport?.slug === filters.sport).map((p) => p.category))].sort(),
    [items, filters.sport],
  )

  function update(patch: Partial<Filters>) {
    // On repart de l'URL réelle (window.location), toujours à jour, et non de `filters`
    // qui ne se met à jour qu'après le rendu : sinon deux saisies rapides
    // (prix min puis max) s'écrasaient et le minimum était perdu.
    const current = parseFilters(new URLSearchParams(window.location.search))
    const qs = filtersToQuery({ ...current, ...patch })
    // API History native : Next.js met à jour useSearchParams sans aller-retour serveur
    // (filtrage instantané, la page reste la même).
    window.history.replaceState(null, '', qs ? `${pathname}?${qs}` : pathname)
  }

  // Filtres actifs sous forme de "puces" supprimables
  const chips: { label: string; clear: Partial<Filters> }[] = [
    ...(filters.sport ? [{ label: sports.find((s) => s.slug === filters.sport)?.label ?? filters.sport, clear: { sport: '', category: '' } }] : []),
    ...(filters.category ? [{ label: filters.category, clear: { category: '' } }] : []),
    ...(filters.min !== null || filters.max !== null
      ? [{ label: `${filters.min ?? 0} € – ${filters.max ?? '∞'} €`, clear: { min: null, max: null } }]
      : []),
    ...filters.complexity.map((c) => ({
      label: COMPLEXITY_OPTIONS.find((o) => o.value === c)?.label ?? c,
      clear: { complexity: filters.complexity.filter((x) => x !== c) },
    })),
  ]

  return (
    <div>
      {/* ---------- Pastilles des sports (filtre principal, toujours visible) ---------- */}
      <div role="group" aria-label="Filtrer par sport" className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
        <button type="button" aria-pressed={!filters.sport} onClick={() => update({ sport: '', category: '' })} className={pill(!filters.sport)}>
          Tous les sports
        </button>
        {sports.map((s) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={filters.sport === s.slug}
            onClick={() => update({ sport: filters.sport === s.slug ? '' : s.slug, category: '' })}
            className={pill(filters.sport === s.slug)}
          >
            {s.label}
          </button>
        ))}
      </div>

    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      {/* ---------- Filtres ---------- */}
      <div>
        <button
          type="button"
          aria-expanded={panelOpen}
          aria-controls="panneau-filtres"
          onClick={() => setPanelOpen((o) => !o)}
          className="glass flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 font-semibold lg:hidden"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          {panelOpen ? 'Masquer les filtres' : 'Afficher les filtres'}
          {chips.length > 0 && <span className="rounded-full bg-accent px-2 text-caption text-accent-ink">{chips.length}</span>}
        </button>

        <section
          id="panneau-filtres"
          aria-labelledby="titre-filtres"
          className={`glass ${panelOpen ? 'block' : 'hidden'} mt-4 space-y-6 rounded-[20px] p-5 lg:sticky lg:top-32 lg:mt-0 lg:block`}
        >
          <h2 id="titre-filtres" className="flex items-center gap-2 font-display text-lg font-extrabold">
            <SlidersHorizontal aria-hidden="true" className="size-5 text-accent" />
            Filtres
          </h2>

          <div>
            <label htmlFor="filtre-categorie" className="mb-1.5 block text-sm font-bold">Catégorie</label>
            <select id="filtre-categorie" value={filters.category} onChange={(e) => update({ category: e.target.value })} className={field}>
              <option value="">Toutes les catégories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-bold">Prix (€)</legend>
            <div className="flex items-center gap-2">
              <label htmlFor="prix-min" className="sr-only">Prix minimum</label>
              <input
                id="prix-min"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="Min"
                value={filters.min ?? ''}
                onChange={(e) => update({ min: e.target.value === '' ? null : Number(e.target.value) })}
                className={field}
              />
              <span aria-hidden="true" className="text-muted">–</span>
              <label htmlFor="prix-max" className="sr-only">Prix maximum</label>
              <input
                id="prix-max"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="Max"
                value={filters.max ?? ''}
                onChange={(e) => update({ max: e.target.value === '' ? null : Number(e.target.value) })}
                className={field}
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1.5 text-sm font-bold">Complexité</legend>
            <div className="flex flex-wrap gap-2">
              {COMPLEXITY_OPTIONS.map((o) => (
                <label key={o.value} className="cursor-pointer">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={filters.complexity.includes(o.value)}
                    onChange={(e) =>
                      update({
                        complexity: e.target.checked ? [...filters.complexity, o.value] : filters.complexity.filter((c) => c !== o.value),
                      })
                    }
                  />
                  <span className="inline-block rounded-full border border-line-strong px-3.5 py-1.5 text-sm font-semibold transition-all peer-checked:border-transparent peer-checked:bg-neon peer-checked:text-night-950 peer-checked:shadow-[0_0_24px_-6px_rgb(198_255_61/0.75)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] hover:border-muted">
                    {o.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {chips.length > 0 && (
            <button
              type="button"
              onClick={() => update({ sport: '', category: '', min: null, max: null, complexity: [] })}
              className="text-sm font-semibold text-accent underline underline-offset-4"
            >
              Effacer les filtres
            </button>
          )}
        </section>
      </div>

      {/* ---------- Résultats ---------- */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div role="search" className="relative flex-1">
            <label htmlFor="recherche" className="mb-1.5 block text-sm font-bold">Rechercher un produit</label>
            <Search aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 size-4 text-muted" />
            <input
              id="recherche"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                update({ q: e.target.value })
              }}
              placeholder="ex. casque, gourde, kayak…"
              className={`${field} pl-10`}
            />
          </div>
          <div className="sm:w-56">
            <label htmlFor="tri" className="mb-1.5 flex items-center gap-1.5 text-sm font-bold">
              <ArrowUpDown aria-hidden="true" className="size-4" /> Trier par
            </label>
            <select id="tri" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortValue })} className={field}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <p aria-live="polite" className="mr-3 flex items-baseline gap-2 font-display text-xl font-bold">
            <span className="font-mono text-3xl font-bold text-accent">{String(results.length).padStart(2, '0')}</span>
            produit{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
          </p>
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => update(c.clear)}
              aria-label={`Retirer le filtre ${c.label}`}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-3 py-1 text-sm font-semibold transition-colors hover:border-line-strong"
            >
              {c.label}
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ))}
        </div>

        {results.length > 0 ? (
          <ProductGrid items={results} eagerCount={4} />
        ) : (
          <div className="glass flex flex-col items-center gap-3 rounded-[20px] border-dashed p-12 text-center">
            <SearchX aria-hidden="true" className="size-10 text-muted" />
            <p className="font-semibold">Aucun produit ne correspond.</p>
            <p className="text-muted">Essayez d&apos;élargir les filtres ou une autre recherche.</p>
          </div>
        )}
      </div>
    </div>
    </div>
  )
}
