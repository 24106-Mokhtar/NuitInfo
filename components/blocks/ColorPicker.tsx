'use client'

/** Choix du coloris : boutons radio natifs (flèches du clavier incluses). */
import { useSelection } from './SelectionContext'

export default function ColorPicker() {
  const { product, modelIndex, setModelIndex } = useSelection()
  if (product.models.length < 2) return null

  return (
    <fieldset>
      <legend className="mb-2 font-semibold">
        Coloris : <span className="font-normal">{product.models[modelIndex].colorLabel}</span>
      </legend>
      <div className="flex flex-wrap gap-3">
        {product.models.map((m, i) => (
          <label key={m.id} className="relative cursor-pointer">
            <input
              type="radio"
              name="coloris"
              className="peer sr-only"
              checked={i === modelIndex}
              onChange={() => setModelIndex(i)}
            />
            <span className="sr-only">
              {m.colorLabel}
              {m.available ? '' : ' (épuisé)'}
            </span>
            <span
              aria-hidden="true"
              style={{ backgroundColor: m.colorHex }}
              className={`block size-10 rounded-full border-2 border-p-line shadow-inner peer-checked:ring-4 peer-checked:ring-p-accent peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[var(--focus)] ${
                m.available ? '' : 'opacity-40'
              }`}
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
