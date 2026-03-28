/**
 * Liste des datasets de l’utilisateur : cartes avec lien vers l’analyse (chat).
 * Données lues directement dans Supabase (filtrage RLS côté base).
 */

import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { DatasetColumn } from '@/lib/types/dataset'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: datasets, error } = await supabase
    .from('datasets')
    .select(
      'id, name, file_name, columns, row_count, created_at'
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const list = datasets ?? []
  const hasError = Boolean(error)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F9FAFB] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Mes datasets
          </h1>
          <Link
            href="/dashboard/upload"
            className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Uploader un fichier
          </Link>
        </div>

        {hasError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            Impossible de charger vos datasets. Vérifiez que la table existe dans Supabase et que
            les politiques RLS sont correctes.
          </div>
        )}

        {!hasError && list.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm transition hover:border-blue-200">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="mb-6 max-w-md text-gray-600">
              Uploadez votre premier fichier pour commencer l’analyse conversationnelle.
            </p>
            <Link
              href="/dashboard/upload"
              className="rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
            >
              Uploader un fichier
            </Link>
          </div>
        )}

        {!hasError && list.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2">
            {list.map((ds) => {
              const cols = (ds.columns as DatasetColumn[]) ?? []
              const colCount = Array.isArray(cols) ? cols.length : 0
              const dateStr = ds.created_at
                ? new Date(ds.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : '—'

              return (
                <li
                  key={ds.id}
                  className="flex flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <h2 className="text-lg font-semibold text-gray-900">{ds.name}</h2>
                  <p className="mt-1 truncate text-sm text-gray-500" title={ds.file_name}>
                    {ds.file_name}
                  </p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <div>
                      <dt className="text-gray-400">Lignes</dt>
                      <dd className="font-medium text-gray-900">{ds.row_count}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-400">Colonnes</dt>
                      <dd className="font-medium text-gray-900">{colCount}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-gray-400">Ajouté le</dt>
                      <dd className="font-medium text-gray-900">{dateStr}</dd>
                    </div>
                  </dl>
                  <div className="mt-6">
                    <Link
                      href={`/dashboard/chat/${ds.id}`}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      Analyser
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
