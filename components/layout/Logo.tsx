/**
 * Logo « Caméléo » (création originale, SVG) :
 * un caméléon stylisé (queue en spirale, gros œil) posé sur une tuile en dégradé
 * neon → bleu → orange : les trois couleurs des gabarits de fiche. Le caméléon « change
 * de couleur » comme les fiches changent de forme. Au survol, la teinte tourne doucement
 * (désactivé si l'utilisateur limite les animations).
 */
export function CameleoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="cameleo-tuile" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c6ff3d" />
          <stop offset="0.55" stopColor="#5b8cff" />
          <stop offset="1" stopColor="#ff7a1a" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="12" fill="url(#cameleo-tuile)" />
      <g fill="none" stroke="#070b14" strokeLinecap="round" strokeLinejoin="round">
        {/* Corps en dôme + tête */}
        <path d="M9.5 24.5C9.5 16.5 15 11 22 11c5.5 0 9.5 3.6 10.5 8.6l.4 2.4c.2 1.4-.9 2.5-2.3 2.5Z" fill="#070b14" strokeWidth="1.5" />
        {/* Queue enroulée */}
        <path d="M10.5 24.5c-3.6.8-4.6 5.6-1 7.3 2.8 1.3 5.4-.9 4.2-3.3-.7-1.4-2.6-1.3-2.9 0" strokeWidth="2.6" />
        {/* Pattes */}
        <path d="M16 25v4.5M25.5 25v4.5" strokeWidth="2.8" />
      </g>
      {/* Œil (cercle clair + pupille) */}
      <circle cx="26.6" cy="17.6" r="3.4" fill="#f5f7fa" />
      <circle cx="27.3" cy="17.6" r="1.5" fill="#070b14" />
    </svg>
  )
}

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`group inline-flex min-w-0 max-w-full items-center gap-2.5 ${className}`}>
      <CameleoMark className="size-9 shrink-0 drop-shadow-[0_0_12px_rgb(198_255_61/0.4)] motion-safe:transition-[filter] motion-safe:duration-700 group-hover:hue-rotate-[70deg]" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate font-display text-xl font-extrabold tracking-tight">
          Caméléo<span aria-hidden="true" className="text-neon">.</span>
        </span>
        <span className="hidden truncate font-mono text-[0.6rem] font-medium uppercase tracking-[0.16em] text-white/70 sm:block">
          La fiche qui s&apos;adapte à vous
        </span>
      </span>
    </span>
  )
}
