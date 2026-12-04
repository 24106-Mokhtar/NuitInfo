/** Squelette de la grille produits, affiché pendant le chargement. */
export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div role="status" aria-label="Chargement des produits">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="overflow-hidden rounded-card border border-line bg-surface">
            <div className="skeleton aspect-square" />
            <div className="space-y-3 p-4">
              <div className="skeleton h-3 w-1/3 rounded" />
              <div className="skeleton h-4 w-5/6 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
              <div className="flex items-center justify-between pt-2">
                <div className="skeleton h-6 w-20 rounded" />
                <div className="skeleton size-10 rounded-full" />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <span className="sr-only">Chargement…</span>
    </div>
  )
}
