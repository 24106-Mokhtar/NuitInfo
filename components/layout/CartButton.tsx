'use client'

import { ShoppingBag } from 'lucide-react'
import { useCart } from '@/components/cart/CartContext'

/** Icône panier + compteur d'articles. */
export default function CartButton() {
  const { count, open } = useCart()
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      className="relative grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-white/10"
    >
      <ShoppingBag aria-hidden="true" className="size-5" />
      <span className="sr-only">Panier{count === 0 ? ', vide' : ' : '}</span>
      {count > 0 && (
        <span
          key={count}
          className="toast absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-neon px-1 text-[0.7rem] font-black text-night-950 shadow-[0_0_12px_rgb(198_255_61/0.7)]"
        >
          {count}
          <span className="sr-only"> article{count > 1 ? 's' : ''}</span>
        </span>
      )}
    </button>
  )
}
