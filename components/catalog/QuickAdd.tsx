'use client'

/**
 * Ajout rapide au panier depuis une carte.
 * - Une seule taille (ou aucune) : ajout direct.
 * - Plusieurs tailles : un petit panneau de "pastilles" s'ouvre pour choisir.
 */
import { useEffect, useId, useRef, useState } from 'react'
import { Plus, ShoppingBag, X } from 'lucide-react'
import { useCart } from '@/components/cart/CartContext'
import { cartKey, cartVariant } from '@/lib/cartLine'
import type { ProductSummary } from '@/lib/catalogFilters'

export default function QuickAdd({ product }: { product: ProductSummary }) {
  const { add } = useCart()
  const [choosing, setChoosing] = useState(false)
  const panelId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const firstSize = useRef<HTMLButtonElement>(null)
  const { modelId, packQuantity, colorLabel, sizes, available } = product.quickAdd
  const needsSize = sizes.length > 1

  useEffect(() => {
    if (choosing) firstSize.current?.focus()
  }, [choosing])

  function addSize(size: string | null) {
    add({
      key: cartKey(product.slug, modelId, size, packQuantity),
      slug: product.slug,
      title: product.title,
      image: product.image,
      variant: cartVariant(colorLabel, size, packQuantity),
      unitPrice: product.price,
    })
    setChoosing(false)
  }

  if (!available) return <span className="text-caption font-semibold text-muted">Épuisé</span>

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => (needsSize ? setChoosing((c) => !c) : addSize(sizes[0]?.label ?? null))}
        aria-expanded={needsSize ? choosing : undefined}
        aria-controls={needsSize ? panelId : undefined}
        aria-label={`Ajouter au panier : ${product.title}`}
        className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-neon text-night-950 shadow-[0_0_24px_-6px_rgb(198_255_61/0.8)] transition-transform duration-300 ease-[var(--ease-spring)] hover:scale-110 active:scale-90"
      >
        <span className="relative">
          <ShoppingBag aria-hidden="true" className="size-5" />
          <Plus aria-hidden="true" className="absolute -bottom-1 -right-1.5 size-3.5 rounded-full bg-neon stroke-[3]" />
        </span>
      </button>

      {needsSize && choosing && (
        <div
          id={panelId}
          role="group"
          aria-label={`Choisir une taille pour ${product.title}`}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setChoosing(false)
              trigger.current?.focus()
            }
          }}
          className="page-enter absolute inset-x-2 bottom-2 z-20 rounded-2xl border border-line bg-surface-solid p-3 shadow-pop"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-bold">Choisissez votre taille</p>
            <button
              type="button"
              onClick={() => {
                setChoosing(false)
                trigger.current?.focus()
              }}
              aria-label="Fermer le choix de taille"
              className="grid size-7 place-items-center rounded-full hover:bg-surface-2"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sizes.map((s, i) => (
              <button
                key={s.label}
                ref={i === sizes.findIndex((x) => x.available) ? firstSize : undefined}
                type="button"
                disabled={!s.available}
                onClick={() => addSize(s.label)}
                className="min-w-11 rounded-full border-2 border-line px-3 py-1.5 text-sm font-semibold transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:line-through disabled:opacity-40"
              >
                {s.label}
                {!s.available && <span className="sr-only"> (épuisé)</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
