'use client'

/** Prix du coloris / lot sélectionné (énorme, vert néon), avec prix barré et remise si présents dans les données. */
import { formatPrice, packPrice } from '@/lib/pricing'
import { useSelection } from './SelectionContext'

export default function PriceTag({ size = 'lg' }: { size?: 'lg' | 'xl' }) {
  const { product, model, pack } = useSelection()
  const price = pack ? packPrice(model, product.packQuantity, pack) : model.price
  const quantity = pack?.quantity ?? product.packQuantity
  const showPrevious = (!pack || pack.official) && model.previousPrice && model.previousPrice > price

  return (
    <div aria-live="polite">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className={`price-neon font-display font-extrabold tracking-tight tabular-nums ${size === 'xl' ? 'text-6xl' : 'text-5xl'}`}>{formatPrice(price)}</span>
        {showPrevious && (
          <>
            <span className="text-p-muted line-through">
              <span className="sr-only">au lieu de </span>
              {formatPrice(model.previousPrice ?? 0)}
            </span>
            {model.discountRate && (
              <span className="rounded-full bg-p-highlight px-2.5 py-0.5 font-mono text-sm font-bold text-night-950">−{model.discountRate} %</span>
            )}
          </>
        )}
      </p>
      {quantity > 1 && <p className="mt-1 text-sm text-p-muted">Lot de {quantity}, soit {formatPrice(price / quantity)} par {product.packUnit}</p>}
    </div>
  )
}
