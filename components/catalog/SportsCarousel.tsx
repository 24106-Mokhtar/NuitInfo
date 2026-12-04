'use client'

/**
 * Carrousel des sports : liste défilante (scroll-snap) + boutons précédent/suivant.
 * Reste une simple liste de liens : utilisable au clavier (Tab), au doigt et sans JS.
 */
import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { prefersReducedMotion } from '@/lib/userPrefs'

export interface SportCard {
  slug: string
  label: string
  tagline: string
  count: number
  cover: string | null
  categories: string[]
}

export default function SportsCarousel({ sports }: { sports: SportCard[] }) {
  const list = useRef<HTMLUListElement>(null)

  function scroll(direction: 1 | -1) {
    const el = list.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const arrow =
    'grid size-11 place-items-center rounded-full border-2 border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent'

  return (
    <div>
      <div className="mb-5 flex justify-end gap-2">
        <button type="button" onClick={() => scroll(-1)} aria-label="Sports précédents" className={arrow}>
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Sports suivants" className={arrow}>
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>
      <ul
        ref={list}
        aria-label="Sports"
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 pt-2 sm:-mx-6 sm:px-6"
      >
        {sports.map((s) => (
          <li key={s.slug} className="w-[78%] shrink-0 snap-start min-[480px]:w-[46%] md:w-[31%] lg:w-[23.5%]">
            <article className="group relative flex h-full flex-col overflow-hidden rounded-card has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-[var(--focus)] border border-line bg-surface shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden bg-photo">
                {s.cover && (
                  <Image
                    src={s.cover}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 24vw, (min-width: 768px) 32vw, 78vw"
                    className="object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                  />
                )}
                <span className="absolute right-3 top-3 rounded-full bg-night-900 px-2.5 py-1 text-caption font-bold text-white">
                  {s.count} produit{s.count > 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-5">
                <h3 className="font-display text-h3 font-extrabold">
                  <Link href={`/sports/${s.slug}`} className="focus-visible:outline-none after:absolute after:inset-0 after:content-['']">
                    {s.label}
                  </Link>
                </h3>
                <p className="text-sm text-muted">{s.tagline}</p>
                <p className="mt-auto flex items-center gap-1 pt-3 text-sm font-bold text-accent">
                  {s.categories.slice(0, 2).join(', ')}
                  {s.categories.length > 2 ? '…' : ''}
                  <ArrowRight aria-hidden="true" className="ml-auto size-4 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  )
}
