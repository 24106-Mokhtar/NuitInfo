'use client'

/** Choix de la taille en "pastilles". Les tailles épuisées restent visibles mais désactivées. */
import { Check } from 'lucide-react'
import { useSelection } from './SelectionContext'

export default function SizeSelector({ legend = 'Taille' }: { legend?: string }) {
  const { model, size, setSize } = useSelection()
  if (model.sizes.length <= 1) return null

  return (
    <fieldset id="choix-taille" tabIndex={-1} className="scroll-mt-40 rounded-lg focus:outline-none">
      <legend className="mb-2.5 flex w-full items-baseline justify-between font-semibold">
        {legend}
        {size && <span className="text-sm font-normal text-p-muted">Sélection : {size}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {model.sizes.map((s) => {
          const selected = size === s.label
          return (
            <button
              key={s.label}
              type="button"
              disabled={!s.available}
              aria-pressed={selected}
              onClick={() => setSize(s.label)}
              className={`wiggle-on-hover inline-flex min-w-14 items-center justify-center gap-1 rounded-full border px-4.5 py-2.5 font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                selected
                  ? 'border-transparent bg-p-accent text-p-accent-ink shadow-[0_0_24px_-4px_var(--p-glow)]'
                  : 'border-line-strong bg-white/[0.04] text-p-ink hover:border-p-accent'
              }`}
            >
              {selected && <Check aria-hidden="true" className="size-4" />}
              {s.label}
              {!s.available && <span className="sr-only"> (épuisé)</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
