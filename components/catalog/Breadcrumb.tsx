/** Fil d'Ariane discret et accessible : <nav> + liste ordonnée + aria-current sur la page courante. */
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export interface Crumb {
  label: string
  href?: string
}

export default function Breadcrumb({ items, className = '' }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Fil d'Ariane" className={`text-caption ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 opacity-90">
        {items.map((c, i) => {
          const last = i === items.length - 1
          return (
            <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1">
              {c.href && !last ? (
                <Link href={c.href} className="inline-flex items-center gap-1 rounded underline-offset-4 hover:underline">
                  {i === 0 && <Home aria-hidden="true" className="size-3.5" />}
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={last ? 'truncate font-semibold' : ''}>
                  {c.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 opacity-60" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
