'use client'

/**
 * GUIDE DES TAILLES INTELLIGENT
 * Le formulaire s'adapte au mode détecté dans les données (pointure ou morphologie),
 * affiche le raisonnement étape par étape, puis applique la taille en un clic.
 */
import { useId, useMemo, useState, type FormEvent } from 'react'
import { adviseFromBody, adviseFromShoeSize, detectSizeGuide, type SizeAdvice } from '@/lib/sizeGuide'
import { useSelection } from './SelectionContext'
import { AlertTriangle, Check, Ruler, Wrench } from 'lucide-react'

type Tone = 'tu' | 'vous'

export default function SmartSizeGuide({ tone = 'vous' }: { tone?: Tone }) {
  const { product, setSize, size } = useSelection()
  const mode = useMemo(() => detectSizeGuide(product), [product])
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const [advice, setAdvice] = useState<SizeAdvice | null>(null)
  const id = useId()

  if (!mode) return null
  const t = (tu: string, vous: string) => (tone === 'tu' ? tu : vous)
  const isBody = mode.kind === 'body'

  function compute(e: FormEvent) {
    e.preventDefault()
    const a = Number(first.replace(',', '.'))
    const b = Number(second.replace(',', '.'))
    if (!mode || !a) return
    setAdvice(mode.kind === 'body' ? adviseFromBody(mode, a, b || null) : adviseFromShoeSize(mode, a))
  }

  const inputClass =
    'w-full rounded-[calc(var(--p-radius)/2)] border-2 border-p-line bg-p-surface px-3 py-2 text-p-ink focus:border-p-accent'

  return (
    <section aria-labelledby={`${id}-title`} className="card p-4">
      <h2 id={`${id}-title`} className="font-heading text-lg font-bold">
        <Ruler aria-hidden="true" className="mr-2 inline size-5 align-[-3px] text-p-accent" />
        {isBody ? 'Trouver ma taille (selon ma morphologie)' : t('Trouve ta taille en 2 secondes', 'Trouver ma taille')}
      </h2>

      <form onSubmit={compute} className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-28 flex-1">
          <label htmlFor={`${id}-a`} className="mb-1 block text-sm font-semibold">
            {isBody ? 'Votre taille (cm)' : t('Ta pointure', 'Votre pointure')}
          </label>
          <input
            id={`${id}-a`}
            inputMode="decimal"
            required
            value={first}
            onChange={(e) => setFirst(e.target.value)}
            placeholder={isBody ? 'ex. 178' : 'ex. 39,5'}
            className={inputClass}
          />
        </div>
        {isBody && (
          <div className="min-w-28 flex-1">
            <label htmlFor={`${id}-b`} className="mb-1 block text-sm font-semibold">
              Entrejambe (cm) <span className="font-normal text-p-muted">facultatif</span>
            </label>
            <input
              id={`${id}-b`}
              inputMode="decimal"
              value={second}
              onChange={(e) => setSecond(e.target.value)}
              placeholder="ex. 83"
              aria-describedby={`${id}-help`}
              className={inputClass}
            />
          </div>
        )}
        <button type="submit" className="rounded-[calc(var(--p-radius)/2)] bg-p-accent px-4 py-2.5 font-semibold text-p-accent-ink">
          {t('Calculer', 'Calculer')}
        </button>
      </form>
      {isBody && (
        <p id={`${id}-help`} className="mt-2 text-xs text-p-muted">
          Entrejambe : pieds nus, dos au mur, mesurez du sol jusqu&apos;à l&apos;entrejambe (un livre serré entre les jambes aide).
        </p>
      )}

      <div aria-live="polite">
        {advice && (
          <div className="animate-enter mt-4 space-y-2 rounded-[calc(var(--p-radius)/2)] bg-p-surface-2 p-3">
            {advice.size && (
              <p className="text-lg">
                {t('Ta taille', 'Taille conseillée')} : <strong className="font-heading text-2xl">{advice.size}</strong>
              </p>
            )}
            {advice.warning && <p className="flex gap-1.5 font-semibold"><AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{advice.warning}</p>}
            <details open={isBody}>
              <summary className="cursor-pointer text-sm font-semibold">Le calcul, étape par étape</summary>
              <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm">
                {advice.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </details>
            {advice.extra && <p className="flex gap-1.5 text-sm"><Wrench aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{advice.extra}</p>}
            {advice.size && advice.size !== size && (
              <button
                type="button"
                onClick={() => setSize(advice.size)}
                className="rounded-[calc(var(--p-radius)/2)] bg-p-accent px-3 py-2 text-sm font-bold text-p-accent-ink"
              >
                {t(`Je prends le ${advice.size}`, `Sélectionner la taille ${advice.size}`)}
              </button>
            )}
            {advice.size && advice.size === size && <p className="flex items-center gap-1.5 text-sm font-semibold"><Check aria-hidden="true" className="size-4" />Taille {size} sélectionnée.</p>}
          </div>
        )}
      </div>
    </section>
  )
}
