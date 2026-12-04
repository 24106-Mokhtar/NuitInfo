'use client'

/**
 * Bouton d'achat. Si la taille manque, on l'explique et on place le focus
 * sur le choix de taille. Sinon l'article part dans le panier (qui s'ouvre)
 * et un toast confirme l'ajout.
 */
import { useState } from 'react'
import { AlertCircle, ShoppingBag } from 'lucide-react'
import { packPrice } from '@/lib/pricing'
import { cartKey, cartVariant } from '@/lib/cartLine'
import { useCart } from '@/components/cart/CartContext'
import { prefersReducedMotion } from '@/lib/userPrefs'
import { useSelection } from './SelectionContext'

/** Logique d'achat partagée par le bouton principal et la barre mobile. */
export function useBuy(missingSizeMessage: string) {
  const { product, model, size, pack } = useSelection()
  const { add } = useCart()
  const [error, setError] = useState('')
  const needsSize = model.sizes.length > 1

  function buy() {
    if (needsSize && !size) {
      setError(missingSizeMessage)
      const sizes = document.getElementById('choix-taille')
      sizes?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      sizes?.focus({ preventScroll: true })
      return
    }
    setError('')
    const quantity = pack?.quantity ?? product.packQuantity
    add({
      key: cartKey(product.slug, model.id, size, quantity),
      slug: product.slug,
      title: product.title,
      image: model.images[0] ?? null,
      variant: cartVariant(model.colorLabel, size, quantity),
      unitPrice: pack ? packPrice(model, product.packQuantity, pack) : model.price,
    })
  }

  return { buy, error, available: model.available }
}

export default function BuyButton({ label, missingSizeMessage }: { label: string; missingSizeMessage: string }) {
  const { buy, error, available } = useBuy(missingSizeMessage)

  return (
    <div>
      <button
        id="bouton-achat"
        type="button"
        onClick={buy}
        disabled={!available}
        className="flex w-full items-center justify-center gap-2.5 rounded-full bg-p-accent px-6 py-4.5 text-lg font-bold text-p-accent-ink shadow-[0_0_0_1px_var(--p-glow),0_14px_44px_-10px_var(--p-glow)] transition-[transform,box-shadow,filter] duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_0_0_1px_var(--p-glow),0_20px_60px_-8px_var(--p-glow)] active:translate-y-0 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ShoppingBag aria-hidden="true" className="size-5" />
        {available ? label : 'Coloris épuisé'}
      </button>
      <p aria-live="assertive" className="mt-2 min-h-6 text-sm font-semibold">
        {error && (
          <span className="animate-enter inline-flex items-center gap-1.5">
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            {error}
          </span>
        )}
      </p>
    </div>
  )
}
