/**
 * Page d’analyse conversationnelle : charge le dataset côté serveur et affiche le chat.
 * Redirige vers le dashboard si le dataset est introuvable ou n’appartient pas à l’utilisateur.
 */

import Link from 'next/link'
import { redirect } from 'next/navigation'
import ChatInterface from '@/components/ChatInterface'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { ColumnInfo } from '@/lib/types/dataset'

type Props = { params: Promise<{ id: string }> }

function parseColumns(raw: unknown): ColumnInfo[] {
  if (!Array.isArray(raw)) return []
  const out: ColumnInfo[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const name = typeof o.name === 'string' ? o.name.trim() : ''
    const type =
      o.type === 'number' || o.type === 'text' || o.type === 'date' ? o.type : 'text'
    if (name) out.push({ name, type })
  }
  return out
}

export default async function ChatDatasetPage({ params }: Props) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: dataset, error } = await supabase
    .from('datasets')
    .select('id, name, columns, row_count')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || !dataset) {
    redirect('/dashboard')
  }

  const columns = parseColumns(dataset.columns)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F9FAFB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[#2563EB] transition hover:text-blue-800"
        >
          ← Mes datasets
        </Link>

        <ChatInterface
          datasetId={dataset.id}
          datasetName={dataset.name}
          columns={columns}
          rowCount={dataset.row_count}
        />
      </div>
    </div>
  )
}
