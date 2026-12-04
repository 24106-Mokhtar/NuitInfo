'use client'

/**
 * Barre d'achat fixe en bas d'écran (mobile et tablette uniquement).
 * Elle n'apparaît que lorsque le bouton d'achat principal est hors de l'écran,
 * pour ne jamais afficher deux boutons identiques en même temps.
 */
import { useEffect, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { formatPrice, packPrice } from '@/lib/pricing'
import { useSelection } from './SelectionContext'
import { useBuy } from './BuyButton'

export default function MobileBuyBar({ label, missingSizeMessage }: { label: string; missingSizeMessage: string }) {
  const { product, model, size, pack } = useSelection()
  const { buy, available } = useBuy(missingSizeMessage)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById('bouton-achat')
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const price = pack ? packPrice(model, product.packQuantity, pack) : model.price

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-p-line bg-surface-solid/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_40px_rgb(0_0_0/0.35)] backdrop-blur-xl transition-transform duration-300 lg:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{product.title}</p>
          <p className="text-caption text-p-muted">
            <strong className="price-neon font-display text-lg">{formatPrice(price)}</strong>
            {size ? ` · taille ${size}` : model.sizes.length > 1 ? ' · choisir une taille' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={buy}
          disabled={!available}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-p-accent px-5 py-3 font-bold text-p-accent-ink shadow-[0_0_24px_-6px_var(--p-glow)] active:scale-95 disabled:opacity-50"
        >
          <ShoppingBag aria-hidden="true" className="size-5" />
          <span className="max-[380px]:sr-only">{available ? label : 'Épuisé'}</span>
        </button>
      </div>
    </div>
  )
}
