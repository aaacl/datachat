'use client'

/**
 * Import CSV/Excel : aperçu, nom du dataset, détection des types, envoi à l’API.
 * Redirige vers le dashboard après enregistrement réussi.
 */

import { useRouter } from 'next/navigation'
import { useCallback, useMemo, useState } from 'react'
import Link from 'next/link'
import FileUploader from '@/components/FileUploader'
import DataPreview from '@/components/DataPreview'
import { detectColumnType } from '@/lib/parseFile'
import type { DatasetColumn, SampleDataPayload } from '@/lib/types/dataset'

export default function UploadPage() {
  const router = useRouter()
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<unknown[][]>([])
  const [fileName, setFileName] = useState('')
  const [datasetName, setDatasetName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const columns: DatasetColumn[] = useMemo(() => {
    if (!headers.length || !rows.length) return []
    return headers.map((name, i) => ({
      name,
      type: detectColumnType(rows.map((r) => r[i])),
    }))
  }, [headers, rows])

  const rowCount = rows.length

  const onFileParsed = useCallback((h: string[], r: unknown[][], fn: string) => {
    setError(null)
    setHeaders(h)
    setRows(r)
    setFileName(fn)
    const base = fn.replace(/\.[^/.]+$/, '')
    setDatasetName(base || 'Mon dataset')
  }, [])

  const onSave = async () => {
    setError(null)
    if (!headers.length || !rows.length) {
      setError('Importez d’abord un fichier valide.')
      return
    }
    const name = datasetName.trim()
    if (!name) {
      setError('Donnez un nom à votre dataset.')
      return
    }

    let sampleData: SampleDataPayload
    if (rowCount <= 500) {
      sampleData = { headers, rows }
    } else {
      sampleData = { headers, rows: rows.slice(0, 5) }
    }

    setSaving(true)
    try {
      const res = await fetch('/api/datasets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          fileName,
          columns,
          rowCount,
          sampleData,
        }),
      })
      const json = (await res.json()) as { error?: string; dataset?: { id: string } }

      if (!res.ok) {
        setError(json.error ?? 'Enregistrement impossible.')
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('Erreur réseau. Réessayez.')
    } finally {
      setSaving(false)
    }
  }

  const hasData = headers.length > 0 && rows.length > 0

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F9FAFB] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#2563EB] hover:text-blue-800"
          >
            ← Retour au dashboard
          </Link>
        </div>

        <h1 className="mb-2 text-2xl font-bold text-gray-900">Importer un fichier</h1>
        <p className="mb-8 text-gray-600">
          CSV ou Excel — aperçu automatique et détection des types de colonnes.
        </p>

        {error && (
          <div
            className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {error}
          </div>
        )}

        <FileUploader onFileParsed={onFileParsed} onError={setError} disabled={saving} />

        {hasData && (
          <div className="mt-10 space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Aperçu des données</h2>
            <DataPreview headers={headers} rows={rows} totalRowCount={rowCount} />

            <div>
              <label htmlFor="dataset-name" className="mb-2 block text-sm font-medium text-gray-700">
                Nom du dataset
              </label>
              <input
                id="dataset-name"
                type="text"
                value={datasetName}
                onChange={(e) => setDatasetName(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-gray-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Ex. Ventes 2024"
                disabled={saving}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void onSave()}
                disabled={saving}
                className="rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? 'Enregistrement…' : 'Sauvegarder'}
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-800 transition hover:bg-gray-50"
              >
                Annuler
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
