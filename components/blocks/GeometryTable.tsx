'use client'

/**
 * Tableau "géométrie & dimensionnement par taille", reconstruit à partir des
 * textes du JSON (voir extractSizeTable). La colonne de la taille choisie est surlignée.
 */
import type { SizeTable } from '@/lib/types'
import { useSelection } from './SelectionContext'

export default function GeometryTable({ table }: { table: SizeTable }) {
  const { size, setSize } = useSelection()

  return (
    <div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tableau de géométrie, défilable horizontalement">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <caption className="pb-3 text-left text-p-muted">
            Valeurs extraites de la fiche officielle. Cliquez sur une taille pour la sélectionner.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="border-b border-p-line p-2">Mesure</th>
              {table.sizes.map((s) => (
                <th key={s} scope="col" className={`border-b border-p-line p-0 ${s === size ? 'bg-p-accent text-p-accent-ink' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={s === size}
                    className="w-full p-2 font-tech text-base font-bold"
                  >
                    {s}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.label} className="odd:bg-p-surface-2/50">
                <th scope="row" className="border-b border-p-line p-2 font-semibold">{row.label}</th>
                {table.sizes.map((s) => (
                  <td
                    key={s}
                    className={`border-b border-p-line p-2 font-tech tabular-nums ${s === size ? 'bg-p-accent/15 font-bold' : ''}`}
                  >
                    {row.values[s] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
