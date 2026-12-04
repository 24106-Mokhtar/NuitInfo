/** Squelette de fiche produit : galerie + bloc d'achat. */
export default function Loading() {
  return (
    <div role="status" aria-label="Chargement de la fiche produit" className="container-page py-10">
      <div aria-hidden="true" className="grid gap-8 md:grid-cols-2">
        <div className="skeleton aspect-square rounded-card" />
        <div className="space-y-4">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-10 w-5/6 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded" />
          <div className="skeleton h-48 rounded-card" />
        </div>
      </div>
    </div>
  )
}
