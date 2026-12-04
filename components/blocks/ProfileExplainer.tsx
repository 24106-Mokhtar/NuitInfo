/**
 * "Pourquoi cette page a cette forme ?" : affiche le calcul du profil.
 * Transparence pour l'utilisateur, et démonstration de l'algorithme pour le jury.
 */
import { ChevronDown, Sparkles } from 'lucide-react'
import { PROFILE_COPY, PROFILE_THRESHOLDS } from '@/lib/profile'
import type { ProductProfile } from '@/lib/types'

export default function ProfileExplainer({ profile }: { profile: ProductProfile }) {
  return (
    <details data-secondary="" className="accordion group card p-4 text-sm sm:p-5">
      <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold [&::-webkit-details-marker]:hidden">
        <Sparkles aria-hidden="true" className="size-5 shrink-0 text-p-accent" />
        <span className="flex-1">
          Pourquoi cette page a cette forme ? <span className="font-normal text-p-muted">(gabarit « {PROFILE_COPY[profile.id].name} »)</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <p className="mt-3 text-p-muted">
        Le gabarit est calculé à partir des données du produit, jamais à partir de son nom. Score ≤ {PROFILE_THRESHOLDS.quickMax} :
        achat express · de 1 à {PROFILE_THRESHOLDS.technicalMin - 1} : équilibré · ≥ {PROFILE_THRESHOLDS.technicalMin} : fiche experte.
      </p>
      <table className="mt-3 w-full max-w-md border-collapse">
        <caption className="sr-only">Détail du score de complexité</caption>
        <thead>
          <tr>
            <th scope="col" className="border-b border-p-line py-1 text-left">Signal détecté</th>
            <th scope="col" className="border-b border-p-line py-1 text-right">Points</th>
          </tr>
        </thead>
        <tbody>
          {profile.reasons.map((r) => (
            <tr key={r.label}>
              <td className="border-b border-p-line py-1">{r.label}</td>
              <td className="border-b border-p-line py-1 text-right tabular-nums">{r.points > 0 ? `+${r.points}` : r.points}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="py-1 text-left">Score total</th>
            <td className="py-1 text-right font-bold tabular-nums">{profile.score}</td>
          </tr>
        </tfoot>
      </table>
    </details>
  )
}
