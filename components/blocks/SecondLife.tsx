'use client'

/**
 * SECONDE VIE
 * Réparabilité (calculée), pièces détachées (lien officiel), reprise / occasion
 * (estimation simulée et transparente), fin de vie, conseils d'entretien.
 */
import { useId, useState } from 'react'
import { formatPrice } from '@/lib/pricing'
import { BUYBACK_MIN_PRICE, CONDITIONS, estimateBuyback, isTextile, repairabilityScore } from '@/lib/secondLife'
import { useSelection } from './SelectionContext'
import { Check, Minus, Recycle, Sparkle } from 'lucide-react'

export default function SecondLife({ hasWorkshop }: { hasWorkshop: boolean }) {
  const { product, model } = useSelection()
  const id = useId()
  const repair = repairabilityScore(product, hasWorkshop)
  const [condition, setCondition] = useState<(typeof CONDITIONS)[number]['id']>('tres-bon')
  const [years, setYears] = useState(2)
  const rate = CONDITIONS.find((c) => c.id === condition)!.rate
  const resellable = model.price >= BUYBACK_MIN_PRICE

  return (
    <section data-secondary="" aria-labelledby={`${id}-title`} className="card p-4 sm:p-5">
      <h2 id={`${id}-title`} className="font-heading text-2xl font-bold">
        <Recycle aria-hidden="true" className="mr-2 inline size-6 align-[-4px] text-p-accent" />Seconde vie
      </h2>

      <div className="mt-4 grid gap-6 md:grid-cols-3">
        {/* 1. Réparabilité */}
        <div>
          <h3 className="font-semibold">Réparabilité</h3>
          <p className="mt-1">
            <span className="font-heading text-4xl font-bold">{repair.score}</span>
            <span className="text-p-muted">/{repair.max}</span>
          </p>
          <ul className="mt-2 space-y-0.5 text-sm">
            {repair.criteria.map((c) => (
              <li key={c.label} className={c.points ? '' : 'text-p-muted'}>
                {c.points ? <Check aria-hidden="true" className="inline size-4 align-[-3px] text-p-accent" /> : <Minus aria-hidden="true" className="inline size-4 align-[-3px]" />} {c.label}{' '}
                <span className="tabular-nums">({c.points}/{c.max})</span>
              </li>
            ))}
          </ul>
          {product.sparePartsUrl && (
            <a href={product.sparePartsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-p-accent underline">
              Voir les pièces détachées<span className="sr-only"> (nouvel onglet)</span>
            </a>
          )}
        </div>

        {/* 2. Reprise / occasion ou fin de vie */}
        <div>
          {resellable ? (
            <>
              <h3 className="font-semibold">Reprise & occasion</h3>
              <p className="text-xs text-p-muted">Estimation simulée : prix × taux selon l&apos;état × 0,85 par année.</p>
              <fieldset className="mt-2">
                <legend className="text-sm font-semibold">État</legend>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {CONDITIONS.map((c) => (
                    <label key={c.id} className="cursor-pointer">
                      <input type="radio" name={`${id}-etat`} className="peer sr-only" checked={c.id === condition} onChange={() => setCondition(c.id)} />
                      <span className="inline-block rounded-full border-2 border-p-line px-2.5 py-1 text-xs font-semibold peer-checked:border-p-accent peer-checked:bg-p-surface-2 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-p-highlight">
                        {c.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label htmlFor={`${id}-annees`} className="mt-3 block text-sm font-semibold">
                Après {years} an{years > 1 ? 's' : ''} d&apos;usage
              </label>
              <input
                id={`${id}-annees`}
                type="range"
                min={0}
                max={8}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-[var(--p-accent)]"
              />
              <p className="mt-1" aria-live="polite">
                Valeur de reprise estimée : <strong className="font-heading text-2xl">{formatPrice(estimateBuyback(model.price, rate, years))}</strong>
              </p>
            </>
          ) : (
            <>
              <h3 className="font-semibold">Fin de vie</h3>
              <p className="mt-1 text-sm">
                {isTextile(product)
                  ? 'Textile : une fois usé, déposez-le dans un point de collecte textile pour qu’il soit recyclé.'
                  : 'Déposez-le en déchetterie ou en point de collecte adapté.'}
              </p>
              {product.climateKgCO2e !== null && (
                <p className="mt-2 text-sm">
                  Impact climat annoncé : <strong>{product.climateKgCO2e.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} kg CO₂e</strong>.
                  Le garder deux fois plus longtemps divise son impact par année d&apos;usage par deux.
                </p>
              )}
            </>
          )}
        </div>

        {/* 3. Entretien (données officielles) */}
        <div>
          <h3 className="font-semibold">Le faire durer</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {[...product.care, ...(product.storage ? [product.storage] : [])].slice(0, 5).map((c) => (
              <li key={c} className="whitespace-pre-line">
                <Sparkle aria-hidden="true" className="mr-1.5 inline size-4 align-[-3px] text-p-accent" />{c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
