import ProductGridSkeleton from '@/components/catalog/ProductGridSkeleton'

/** Squelette affiché pendant le chargement du catalogue. */
export default function Loading() {
  return (
    <div className="container-page py-10">
      <div className="skeleton h-10 w-64 rounded-lg" />
      <div className="skeleton mt-3 h-4 w-96 max-w-full rounded" />
      <div className="mt-10">
        <ProductGridSkeleton />
      </div>
    </div>
  )
}
