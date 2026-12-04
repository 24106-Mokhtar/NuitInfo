/**
 * PANIER (côté navigateur)
 * Petit "store" externe lu avec useSyncExternalStore :
 *  - sauvegarde dans localStorage (protégée par try/catch : navigation privée, quota…),
 *  - synchronisation entre onglets via l'événement "storage",
 *  - rendu serveur : panier vide (aucune différence d'hydratation).
 */
export interface CartItem {
  /** Identifiant de ligne : produit + coloris + taille + lot */
  key: string
  slug: string
  title: string
  image: string | null
  /** Ex. "bleu · taille M · lot de 5" */
  variant: string
  unitPrice: number
  qty: number
}

const STORAGE_KEY = 'cameleo-panier'
const EMPTY: CartItem[] = []
const MAX_QTY = 20

let items: CartItem[] | null = null
const listeners = new Set<() => void>()

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as CartItem[]).filter((i) => i && typeof i.key === 'string' && i.qty > 0) : []
  } catch {
    return []
  }
}

function save(next: CartItem[]) {
  items = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Stockage indisponible : le panier reste en mémoire pour la session
  }
  listeners.forEach((l) => l())
}

export const cartStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        items = load()
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  },
  getSnapshot(): CartItem[] {
    if (items === null) items = load()
    return items
  },
  getServerSnapshot(): CartItem[] {
    return EMPTY
  },
  add(item: Omit<CartItem, 'qty'>, qty = 1) {
    const current = cartStore.getSnapshot()
    const existing = current.find((i) => i.key === item.key)
    save(
      existing
        ? current.map((i) => (i.key === item.key ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        : [...current, { ...item, qty }],
    )
  },
  setQty(key: string, qty: number) {
    const current = cartStore.getSnapshot()
    save(qty <= 0 ? current.filter((i) => i.key !== key) : current.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)))
  },
  remove(key: string) {
    save(cartStore.getSnapshot().filter((i) => i.key !== key))
  },
  clear() {
    save([])
  },
}
