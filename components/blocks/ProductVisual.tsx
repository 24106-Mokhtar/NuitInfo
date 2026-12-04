/**
 * Visuel de secours quand un produit n'a pas de photo (ex. produits d'illustration).
 */
import { productIcon } from '@/lib/icons'
import NamedIcon from '@/components/ui/NamedIcon'
import type { Product } from '@/lib/types'

export default function ProductVisual({ product }: { product: Product }) {
  return (
    <div
      role="img"
      aria-label={`Illustration : ${product.nature || product.title}`}
      className="flex size-full items-center justify-center bg-p-surface-2 text-8xl"
    >
      <NamedIcon name={productIcon(product)} className="size-1/3" />
    </div>
  )
}
