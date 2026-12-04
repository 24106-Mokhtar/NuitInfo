'use client'

/**
 * PANIER LATÉRAL
 * <dialog> natif ouvert en modal : piège du focus, touche Échap et
 * arrière-plan inerte sont gérés par le navigateur. Animation en CSS (globals.css).
 */
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { formatPrice } from '@/lib/pricing'
import { useCart } from './CartContext'

export default function CartDrawer() {
  const { items, count, total, isOpen, close, setQty, remove, toast, notify } = useCart()
  const ref = useRef<HTMLDialogElement>(null)
  // Élément qui avait le focus avant l'ouverture : il le retrouve à la fermeture
  const returnFocus = useRef<HTMLElement | null>(null)

  // Synchronise l'état React avec le <dialog>
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
    }
    if (!isOpen && dialog.open) dialog.close()
    if (!isOpen && returnFocus.current) {
      // Si le déclencheur a disparu (ex. bouton de la barre mobile masquée), on vise le bouton panier
      const target = returnFocus.current.isConnected ? returnFocus.current : document.querySelector<HTMLElement>('header button[aria-haspopup="dialog"]')
      target?.focus()
      returnFocus.current = null
    }
  }, [isOpen])

  return (
    <dialog
      ref={ref}
      aria-labelledby="panier-titre"
      onClose={close}
      // Clic sur l'arrière-plan (hors du panneau) : fermeture
      onClick={(e) => e.target === e.currentTarget && close()}
      className="drawer border-l border-white/10 bg-night-950/75 p-0 text-ink shadow-[-30px_0_80px_rgb(0_0_0/0.5)] backdrop-blur-2xl [html[data-theme=light]_&]:bg-white/85"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 id="panier-titre" className="flex items-center gap-3 font-display text-2xl font-extrabold">
            <span aria-hidden="true" className="grid size-10 place-items-center rounded-2xl bg-neon text-night-950 shadow-[0_0_24px_-4px_rgb(198_255_61/0.7)]">
              <ShoppingBag className="size-5" />
            </span>
            Votre panier
            <span className="text-base font-semibold text-muted">({count})</span>
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Fermer le panier"
            className="grid size-10 place-items-center rounded-full transition-colors hover:bg-surface-2"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        {/* Annonce pour les lecteurs d'écran (le toast visuel est hors du dialogue) */}
        <p role="status" className="sr-only">{toast?.message}</p>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-surface-2">
              <ShoppingBag aria-hidden="true" className="size-9 text-muted" />
            </span>
            <p className="font-semibold">Votre panier est vide.</p>
            <Link href="/produits" onClick={close} className="btn btn-primary">
              Découvrir le catalogue
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {items.map((item) => (
                <li key={item.key} className="glass flex gap-4 rounded-[20px] p-3">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-photo">
                    {item.image && <Image src={item.image} alt="" fill sizes="80px" className="object-contain mix-blend-multiply" />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link href={`/produits/${item.slug}`} onClick={close} className="line-clamp-2 font-semibold leading-snug hover:underline">
                      {item.title}
                    </Link>
                    {item.variant && <p className="text-caption text-muted">{item.variant}</p>}
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-line" role="group" aria-label={`Quantité de ${item.title}`}>
                        <button
                          type="button"
                          onClick={() => setQty(item.key, item.qty - 1)}
                          aria-label="Diminuer la quantité"
                          className="grid size-8 place-items-center rounded-full hover:bg-surface-2"
                        >
                          <Minus aria-hidden="true" className="size-4" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold tabular-nums" aria-live="polite">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          aria-label="Augmenter la quantité"
                          className="grid size-8 place-items-center rounded-full hover:bg-surface-2"
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                      <p className="font-mono font-bold tabular-nums">{formatPrice(item.unitPrice * item.qty)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.key)}
                    aria-label={`Supprimer ${item.title} du panier`}
                    className="grid size-9 shrink-0 place-items-center self-start rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-danger"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>

            <footer className="space-y-3 border-t border-line px-6 py-6">
              <p className="flex items-baseline justify-between">
                <span className="font-semibold">Total</span>
                <span className="price-neon font-display text-4xl font-extrabold tabular-nums">{formatPrice(total)}</span>
              </p>
              <p className="text-caption text-muted">Livraison calculée à l&apos;étape suivante. Démonstration : aucun paiement réel.</p>
              <button
                type="button"
                onClick={() => notify('Démonstration : la commande n’est pas disponible.')}
                className="btn btn-neon w-full text-lg"
              >
                Commander
              </button>
              <button type="button" onClick={close} className="w-full py-2 text-sm font-semibold text-accent underline-offset-4 hover:underline">
                Continuer mes achats
              </button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  )
}
