'use client'

/**
 * Bande des sports défilante (accueil).
 * - Défilement continu en CSS, en pause au survol, au focus clavier et via le bouton
 *   Pause (WCAG 2.2.2 : tout mouvement de plus de 5 s doit pouvoir être arrêté).
 * - Mouvement réduit / lecture épurée : pas d'animation, simple liste défilable à la main.
 * - La 2e copie (nécessaire à la boucle) est masquée aux lecteurs d'écran et hors tabulation.
 */
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, Pause, Play } from 'lucide-react'

export interface SportTile {
  slug: string
  label: string
  tagline: string
  count: number
  cover: string | null
}

function Tile({ s, hidden }: { s: SportTile; hidden?: boolean }) {
  return (
    <li className="w-64 shrink-0 sm:w-72" aria-hidden={hidden || undefined}>
      <Link
        href={`/sports/${s.slug}`}
        tabIndex={hidden ? -1 : undefined}
        className="glass glow-hover group flex items-center gap-4 rounded-[20px] p-3 pr-5"
      >
        <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-photo">
          {s.cover && (
            <Image
              src={s.cover}
              alt=""
              fill
              sizes="80px"
              className="object-contain p-1.5 mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2 font-display text-lg font-bold">
            {s.label}
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <span className="block truncate text-sm text-muted">{s.tagline}</span>
          <span className="mt-1 block font-mono text-caption text-accent">
            {String(s.count).padStart(2, '0')} produit{s.count > 1 ? 's' : ''}
          </span>
        </span>
      </Link>
    </li>
  )
}

export default function SportsMarquee({ sports }: { sports: SportTile[] }) {
  const [paused, setPaused] = useState(false)

  return (
    <div>
      <div className="container-page mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="marquee-toggle inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
          {paused ? 'Relancer le défilement' : 'Mettre en pause le défilement'}
        </button>
      </div>
      <div
        className="marquee no-scrollbar relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
        data-paused={paused || undefined}
      >
        <div className="marquee-track flex w-max gap-4 py-4">
          <ul aria-label="Sports" className="flex gap-4">
            {sports.map((s) => <Tile key={s.slug} s={s} />)}
          </ul>
          <ul aria-hidden="true" className="marquee-dup flex gap-4">
            {sports.map((s) => <Tile key={s.slug} s={s} hidden />)}
          </ul>
        </div>
      </div>
    </div>
  )
}
