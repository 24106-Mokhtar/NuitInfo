import { Star } from 'lucide-react'

/**
 * Note en étoiles (remplissage partiel). Purement visuel : la note est
 * aussi donnée en texte pour les lecteurs d'écran.
 */
export default function Stars({ rating, count, size = 'sm', className = '' }: { rating: number; count?: number; size?: 'sm' | 'md'; className?: string }) {
  const icon = size === 'sm' ? 'size-3.5' : 'size-4.5'
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100))
  const label = rating.toFixed(1).replace('.', ',')

  return (
    <p className={`flex items-center gap-1.5 ${size === 'sm' ? 'text-caption' : 'text-sm'} ${className}`}>
      <span aria-hidden="true" className="relative inline-flex">
        <span className="flex text-line">
          {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${icon} fill-current`} strokeWidth={0} />)}
        </span>
        <span className="absolute inset-0 flex overflow-hidden text-amber-400" style={{ width: `${pct}%` }}>
          {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${icon} shrink-0 fill-current`} strokeWidth={0} />)}
        </span>
      </span>
      <span className="sr-only">Note : {label} sur 5</span>
      <span aria-hidden="true" className="font-bold">{label}</span>
      {count !== undefined && <span>({count.toLocaleString('fr-FR')} avis)</span>}
    </p>
  )
}
