'use client'

/**
 * Notification "toast". Affichée avec l'API Popover (couche supérieure du navigateur) :
 * elle reste visible même au-dessus du panier ouvert. Disparaît après 2,6 s.
 */
import { useEffect, useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useCart } from './CartContext'

export default function Toaster() {
  const { toast } = useCart()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !toast || typeof el.showPopover !== 'function') return
    // Ré-ouvrir pour repasser au premier plan (au-dessus d'un dialogue ouvert entre-temps)
    if (el.matches(':popover-open')) el.hidePopover()
    el.showPopover()
    const timer = window.setTimeout(() => el.matches(':popover-open') && el.hidePopover(), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className="inset-auto bottom-6 left-1/2 m-0 -translate-x-1/2 overflow-visible border-0 bg-transparent p-0"
    >
      {toast && (
        <p
          key={toast.id}
          className="toast on-dark flex max-w-[90vw] items-center gap-2 rounded-full border border-neon/30 bg-night-950/85 px-5 py-3 font-semibold text-white shadow-[0_0_40px_-8px_rgb(198_255_61/0.6)] backdrop-blur-xl"
        >
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-neon" />
          {toast.message}
        </p>
      )}
    </div>
  )
}
