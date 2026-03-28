/**
 * POST : suggère 4 questions pertinentes à partir du schéma d’un dataset (Claude).
 */

import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { suggestQuestions } from '@/lib/claude'
import type { DatasetColumn } from '@/lib/types/dataset'

type Body = { datasetId?: string }

function parseColumns(raw: unknown): DatasetColumn[] {
  if (!Array.isArray(raw)) return []
  const out: DatasetColumn[] = []
  for (const c of raw) {
    if (!c || typeof c !== 'object') continue
    const o = c as Record<string, unknown>
    const name = typeof o.name === 'string' ? o.name : ''
    const type = o.type === 'number' || o.type === 'text' || o.type === 'date' ? o.type : 'text'
    if (name) out.push({ name, type })
  }
  return out
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })
    }

    let body: Body
    try {
      body = (await request.json()) as Body
    } catch {
      return NextResponse.json({ error: 'Corps JSON invalide.' }, { status: 400 })
    }

    const datasetId = typeof body.datasetId === 'string' ? body.datasetId.trim() : ''
    if (!datasetId) {
      return NextResponse.json({ error: 'datasetId est requis.' }, { status: 400 })
    }

    const { data: row, error: fetchError } = await supabase
      .from('datasets')
      .select('id, columns')
      .eq('id', datasetId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (fetchError || !row) {
      return NextResponse.json({ error: 'Dataset introuvable.' }, { status: 404 })
    }

    const schema = parseColumns(row.columns)
    if (schema.length === 0) {
      return NextResponse.json(
        { error: 'Schéma de données invalide pour ce dataset.' },
        { status: 400 }
      )
    }

    try {
      const questions = await suggestQuestions(schema)
      return NextResponse.json({ questions })
    } catch (e) {
      console.error('suggest', e)
      const msg =
        e instanceof Error ? e.message : 'Erreur lors de la génération des suggestions.'
      return NextResponse.json(
        { error: `Échec des suggestions : ${msg}` },
        { status: 500 }
      )
    }
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
