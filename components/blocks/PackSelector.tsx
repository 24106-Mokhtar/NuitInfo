'use client'

/**
 * Choix du lot (1 / 3 / 5 paires) avec prix dégressif.
 * Le lot officiel vient du JSON ; les autres sont signalés "prix simulé".
 */
import { formatPrice, packPrice } from '@/lib/pricing'
import { useSelection } from './SelectionContext'

export default function PackSelector({ unitNoun = 'unité' }: { unitNoun?: string }) {
  const { product, model, packIndex, setPackIndex } = useSelection()
  if (product.packs.length < 2) return null

  // Prix unitaire du plus petit lot = référence pour calculer l'économie
  const reference = packPrice(model, product.packQuantity, product.packs[0]) / product.packs[0].quantity

  return (
    <fieldset>
      <legend className="mb-2 font-semibold">Choisis ton lot</legend>
      <div className="grid grid-cols-3 gap-2">
        {product.packs.map((pack, i) => {
          const price = packPrice(model, product.packQuantity, pack)
          const unit = price / pack.quantity
          const saving = Math.round((1 - unit / reference) * 100)
          return (
            <label key={pack.quantity} className="cursor-pointer">
              <input
                type="radio"
                name="lot"
                className="peer sr-only"
                checked={i === packIndex}
                onChange={() => setPackIndex(i)}
              />
              <span className="wiggle-on-hover flex h-full flex-col items-center gap-0.5 rounded-p border border-line-strong bg-white/[0.04] p-3 text-center transition-[border-color,background-color,transform] hover:border-p-accent peer-checked:border-p-accent peer-checked:bg-p-surface-2 peer-checked:shadow-[0_0_28px_-6px_var(--p-glow)] peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]">
                <span className="font-heading text-2xl font-bold">×{pack.quantity}</span>
                <span className="font-semibold">{formatPrice(price)}</span>
                <span className="text-xs text-p-muted">{formatPrice(unit)} / {unitNoun}</span>
                {saving > 0 && (
                  <span className="mt-1 rounded-full bg-p-highlight px-2 py-0.5 font-mono text-xs font-bold text-night-950">
                    −{saving} %
                  </span>
                )}
                {!pack.official && <span className="mt-1 text-[0.7rem] italic text-p-muted">prix simulé</span>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
