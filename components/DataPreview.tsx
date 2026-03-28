/**
 * Tableau HTML scrollable des premières lignes (aperçu import).
 * Affiche le nombre total de lignes du jeu de données sous le tableau.
 */

type Props = {
  headers: string[]
  rows: unknown[][]
  /** Nombre total de lignes dans le fichier (peut être > rows.length) */
  totalRowCount: number
  /** Nombre de lignes affichées dans le tableau (défaut 10) */
  previewLimit?: number
}

export default function DataPreview({
  headers,
  rows,
  totalRowCount,
  previewLimit = 10,
}: Props) {
  const displayRows = rows.slice(0, previewLimit)

  return (
    <div className="w-full space-y-2">
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              {headers.map((h, i) => (
                <th
                  key={`h-${i}`}
                  scope="col"
                  className="whitespace-nowrap px-3 py-2 font-semibold text-gray-900"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {displayRows.map((row, ri) => (
              <tr key={ri} className="transition-colors hover:bg-gray-50/80">
                {headers.map((_, ci) => (
                  <td key={ci} className="max-w-[240px] truncate px-3 py-2 text-gray-700">
                    {formatCell(row[ci])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-600">
        Aperçu : <span className="font-medium text-gray-900">{displayRows.length}</span> ligne
        {displayRows.length > 1 ? 's' : ''} affichée{displayRows.length > 1 ? 's' : ''} sur{' '}
        <span className="font-medium text-gray-900">{totalRowCount}</span> au total.
      </p>
    </div>
  )
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toLocaleDateString('fr-FR')
  return String(value)
}
