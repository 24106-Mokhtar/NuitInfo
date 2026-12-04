'use client'

/**
 * MISE EN SITUATION TERRAIN
 * Un petit "diorama" animé change selon le terrain choisi, et la fiche met en
 * avant les phrases officielles utiles sur ce terrain. Le terrain choisi
 * influence aussi les accessoires recommandés (état partagé).
 */
import { useMemo } from 'react'
import { Moon } from 'lucide-react'
import { availableTerrains, terrainHighlights } from '@/lib/fieldScene'
import { productIcon } from '@/lib/icons'
import NamedIcon from '@/components/ui/NamedIcon'
import { shorten } from '@/lib/text'
import { useSelection } from './SelectionContext'

export default function FieldScene({ title = 'Mise en situation' }: { title?: string }) {
  const { product, terrain: terrainId, setTerrain } = useSelection()
  const terrains = useMemo(() => availableTerrains(product), [product])
  const terrain = terrains.find((t) => t.id === terrainId) ?? terrains[0]
  const highlights = useMemo(() => (terrain ? terrainHighlights(product, terrain) : []), [product, terrain])

  if (!terrain) return null

  return (
    <section data-secondary="" aria-labelledby="scene-title" className="card overflow-hidden">
      <div className="p-4 pb-0 sm:p-5 sm:pb-0">
        <h2 id="scene-title" className="font-heading text-2xl font-bold">{title}</h2>
        <fieldset className="mt-3">
          <legend className="sr-only">Choisir un terrain</legend>
          <div className="flex flex-wrap gap-2">
            {terrains.map((t) => (
              <label key={t.id} className="cursor-pointer">
                <input
                  type="radio"
                  name="terrain"
                  className="peer sr-only"
                  checked={t.id === terrain.id}
                  onChange={() => setTerrain(t.id)}
                />
                <span className="inline-block rounded-full border-2 border-p-line px-3 py-1.5 text-sm font-semibold peer-checked:border-p-accent peer-checked:bg-p-accent peer-checked:text-p-accent-ink peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-p-highlight">
                  <NamedIcon name={t.icon} className="size-4 shrink-0" />
                  {t.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-4 grid md:grid-cols-[1.1fr_1fr]">
        {/* Diorama décoratif : ciel, collines, sprite qui avance */}
        <div
          aria-hidden="true"
          className="relative h-48 overflow-hidden md:h-auto md:min-h-56"
          style={{ background: `linear-gradient(180deg, ${terrain.sky[0]}, ${terrain.sky[1]})` }}
        >
          {terrain.night && (
            <>
              <Moon className="absolute right-8 top-5 size-10 fill-[#fff4c2] text-[#fff4c2]" />
              {[12, 30, 48, 66, 80].map((x, i) => (
                <span key={x} className="scene-twinkle absolute size-1.5 rounded-full bg-white" style={{ left: `${x}%`, top: `${10 + (i % 3) * 12}%`, animationDelay: `${i * 0.4}s` }} />
              ))}
            </>
          )}
          {terrain.id === 'boue' && (
            <span className="scene-rain absolute inset-0" />
          )}
          <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/2 w-full">
            <path d="M0 70 Q 60 30 120 60 T 240 50 T 400 55 V120 H0 Z" fill={terrain.ground} opacity="0.55" />
            <path d="M0 90 Q 80 70 160 88 T 320 80 T 400 85 V120 H0 Z" fill={terrain.ground} />
          </svg>
          <span key={terrain.id} className="scene-sprite absolute bottom-[18%] grid size-14 place-items-center rounded-full bg-night-950/85 text-p-accent shadow-[0_0_24px_var(--p-glow)]">
            <NamedIcon name={productIcon(product)} className="size-8" />
          </span>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-p-accent">Mission</p>
          <p className="font-heading text-xl font-bold">
            <NamedIcon name={terrain.icon} className="inline size-5 align-[-0.2em] text-p-accent" />{' '}
            {terrain.mission}
          </p>
          <p className="text-sm font-semibold">Ce qui compte ici, d&apos;après la fiche officielle :</p>
          {highlights.length ? (
            <ul className="space-y-2">
              {highlights.map((h) => (
                <li key={h.text} className="animate-enter rounded-[calc(var(--p-radius)/2)] border-l-4 border-p-accent bg-p-surface-2 px-3 py-2 text-sm">
                  {shorten(h.text, 160)}
                  <span className="block text-xs text-p-muted">Source : {h.source}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-p-muted">La fiche ne mentionne pas d&apos;atout spécifique pour ce terrain.</p>
          )}
        </div>
      </div>
    </section>
  )
}
