'use client'

/**
 * État partagé de la fiche : coloris, taille, lot et terrain choisis.
 * La galerie, le prix, le tableau de géométrie… lisent tous ce même état.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Pack, Product, ProductModel } from '@/lib/types'
import { availableTerrains } from '@/lib/fieldScene'

interface Selection {
  product: Product
  model: ProductModel
  modelIndex: number
  setModelIndex: (i: number) => void
  size: string | null
  setSize: (s: string | null) => void
  pack: Pack | null
  packIndex: number
  setPackIndex: (i: number) => void
  /** Terrain choisi dans la mise en situation (influence les accessoires). */
  terrain: string | null
  setTerrain: (t: string | null) => void
}

const SelectionContext = createContext<Selection | null>(null)

export function SelectionProvider({ product, children }: { product: Product; children: ReactNode }) {
  const [modelIndex, setModelIndexState] = useState(0)
  const [packIndex, setPackIndex] = useState(() => Math.max(0, product.packs.findIndex((p) => p.official)))

  // Si une seule taille existe (ex. tente "2 places"), elle est pré-sélectionnée
  const onlySize = product.models[0]?.sizes.length === 1 ? product.models[0].sizes[0].label : null
  const [size, setSize] = useState<string | null>(onlySize)
  const [terrain, setTerrain] = useState<string | null>(() => availableTerrains(product)[0]?.id ?? null)

  const value = useMemo<Selection>(() => {
    const model = product.models[modelIndex] ?? product.models[0]
    return {
      product,
      model,
      modelIndex,
      // Changer de coloris : on garde la taille seulement si elle existe dans ce coloris
      setModelIndex: (i: number) => {
        setModelIndexState(i)
        const next = product.models[i]
        if (size && !next?.sizes.some((s) => s.label === size && s.available)) setSize(onlySize)
      },
      size,
      setSize,
      pack: product.packs[packIndex] ?? null,
      packIndex,
      setPackIndex,
      terrain,
      setTerrain,
    }
  }, [product, modelIndex, size, packIndex, onlySize, terrain])

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>
}

export function useSelection(): Selection {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelection doit être utilisé dans <SelectionProvider>')
  return ctx
}
