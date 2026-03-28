/**
 * POST : analyse une question sur un dataset — réponse texte + graphique optionnel.
 * Accepte un historique conversationnel (texte uniquement, max 10 tours côté client).
 */

import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { analyzeData, sampleDataToRecordRows, type ChatHistoryTurn } from '@/lib/claude'
import type { DatasetColumn } from '@/lib/types/dataset'

type Body = {
  datasetId?: string
  question?: string
  history?: unknown
}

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

function parseHistory(raw: unknown): ChatHistoryTurn[] {
  if (!Array.isArray(raw)) return []
  const out: ChatHistoryTurn[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    if (o.role !== 'user' && o.role !== 'assistant') continue
    const content = typeof o.content === 'string' ? o.content : ''
    if (!content.trim()) continue
    out.push({ role: o.role, content })
  }
  return out.slice(-10)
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
    const question = typeof body.question === 'string' ? body.question.trim() : ''
    const history = parseHistory(body.history)

    if (!datasetId || !question) {
      return NextResponse.json(
        { error: 'datasetId et question sont requis.' },
        { status: 400 }
      )
    }

    const { data: row, error: fetchError } = await supabase
      .from('datasets')
      .select('id, user_id, columns, sample_data')
      .eq('id', datasetId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (fetchError || !row) {
      return NextResponse.json({ error: 'Dataset introuvable.' }, { status: 404 })
    }

    const schema = parseColumns(row.columns)
    const rows = sampleDataToRecordRows(row.sample_data)

    if (schema.length === 0) {
      return NextResponse.json(
        { error: 'Schéma de données invalide pour ce dataset.' },
        { status: 400 }
      )
    }

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Aucune donnée disponible pour l’analyse.' },
        { status: 400 }
      )
    }

    try {
      const result = await analyzeData(schema, rows, question, history.length ? history : undefined)
      return NextResponse.json({
        answer: result.answer,
        chart: result.chart,
      })
    } catch (e) {
      console.error('analyze', e)
      const msg =
        e instanceof Error ? e.message : 'Erreur lors de l’analyse par l’assistant.'
      return NextResponse.json(
        { error: `Échec de l’analyse : ${msg}` },
        { status: 500 }
      )
    }
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
