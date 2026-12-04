import ProductGridSkeleton from '@/components/catalog/ProductGridSkeleton'

/** Squelette affiché pendant le chargement d'une page sport. */
export default function Loading() {
  return (
    <>
      <div className="hero-glow h-56" />
      <div className="container-page py-10">
        <ProductGridSkeleton count={4} />
      </div>
    </>
  )
}
