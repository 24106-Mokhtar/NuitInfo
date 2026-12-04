'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Lien de navigation qui signale la page courante (aria-current) pour les lecteurs d'écran. */
export default function NavLink({ href, children, onNavigate, className = '' }: { href: string; children: ReactNode; onNavigate?: () => void; className?: string }) {
  const pathname = usePathname()
  const active = href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
        active ? 'bg-neon text-night-950 shadow-[0_0_24px_-4px_rgb(198_255_61/0.6)]' : 'text-white/85 hover:bg-white/[0.08] hover:text-white'
      } ${className}`}
    >
      {children}
    </Link>
  )
}
