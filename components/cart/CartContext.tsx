'use client'

/**
 * Contexte panier + notifications.
 * - Les articles viennent du store externe (lib/cartStore.ts, localStorage).
 * - L'ouverture du panier latéral et le toast sont de l'état d'interface.
 */
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { cartStore, type CartItem } from '@/lib/cartStore'

interface Toast {
  id: number
  message: string
}

interface CartContextValue {
  items: CartItem[]
  count: number
  total: number
  isOpen: boolean
  open: () => void
  close: () => void
  /** Ajoute un article, ouvre le panier et affiche un toast. */
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  toast: Toast | null
  notify: (message: string) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot)
  const [isOpen, setIsOpen] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  const notify = useCallback((message: string) => setToast({ id: Date.now(), message }), [])

  const value = useMemo<CartContextValue>(() => {
    return {
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((s, i) => s + i.qty * i.unitPrice, 0),
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add: (item, qty = 1) => {
        cartStore.add(item, qty)
        setIsOpen(true)
        notify(`Ajouté au panier : ${item.title}`)
      },
      setQty: cartStore.setQty,
      remove: (key) => {
        const item = items.find((i) => i.key === key)
        cartStore.remove(key)
        if (item) notify(`Retiré du panier : ${item.title}`)
      },
      toast,
      notify,
    }
  }, [items, isOpen, toast, notify])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>')
  return ctx
}
