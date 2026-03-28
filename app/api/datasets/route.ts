/**
 * GET : liste les datasets de l’utilisateur connecté.
 * POST : crée un dataset (métadonnées + échantillon JSON dans sample_data).
 */

import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { DatasetColumn, SampleDataPayload } from '@/lib/types/dataset'

const MAX_BODY_BYTES = 12 * 1024 * 1024 // garde-fou côté serveur (~12 Mo JSON)

type PostBody = {
  name: string
  fileName: string
  columns: DatasetColumn[]
  rowCount: number
  sampleData: SampleDataPayload
}

function isValidColumnType(t: string): t is DatasetColumn['type'] {
  return t === 'number' || t === 'text' || t === 'date'
}

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('datasets')
      .select(
        'id, user_id, name, file_name, columns, row_count, sample_data, storage_table, created_at'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('datasets GET', error)
      return NextResponse.json(
        { error: 'Impossible de charger les datasets.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ datasets: data ?? [] })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const contentLength = request.headers.get('content-length')
    if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Requête trop volumineuse.' }, { status: 413 })
    }

    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })
    }

    let body: PostBody
    try {
      body = (await request.json()) as PostBody
    } catch {
      return NextResponse.json({ error: 'Corps de requête JSON invalide.' }, { status: 400 })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const fileName = typeof body.fileName === 'string' ? body.fileName.trim() : ''

    if (!name || name.length > 200) {
      return NextResponse.json(
        { error: 'Le nom du dataset est requis (200 caractères max).' },
        { status: 400 }
      )
    }
    if (!fileName || fileName.length > 500) {
      return NextResponse.json({ error: 'Nom de fichier invalide.' }, { status: 400 })
    }

    if (!Array.isArray(body.columns) || body.columns.length === 0) {
      return NextResponse.json({ error: 'La liste des colonnes est requise.' }, { status: 400 })
    }

    for (const col of body.columns) {
      if (!col || typeof col.name !== 'string' || !col.name.trim()) {
        return NextResponse.json({ error: 'Chaque colonne doit avoir un nom.' }, { status: 400 })
      }
      if (!isValidColumnType(col.type)) {
        return NextResponse.json({ error: 'Type de colonne invalide.' }, { status: 400 })
      }
    }

    const rowCount =
      typeof body.rowCount === 'number' && Number.isFinite(body.rowCount)
        ? Math.floor(body.rowCount)
        : NaN
    if (rowCount < 1 || rowCount > 10_000_000) {
      return NextResponse.json({ error: 'Nombre de lignes invalide.' }, { status: 400 })
    }

    const sample = body.sampleData
    if (
      !sample ||
      !Array.isArray(sample.headers) ||
      !Array.isArray(sample.rows) ||
      sample.headers.length !== body.columns.length
    ) {
      return NextResponse.json({ error: 'Données d’échantillon invalides.' }, { status: 400 })
    }

    const maxSampleRows = rowCount <= 500 ? rowCount : 5
    if (sample.rows.length > maxSampleRows) {
      return NextResponse.json(
        { error: 'Trop de lignes dans l’échantillon pour les métadonnées envoyées.' },
        { status: 400 }
      )
    }
    if (rowCount <= 500 && sample.rows.length !== rowCount) {
      return NextResponse.json(
        { error: 'Le nombre de lignes de l’échantillon ne correspond pas au total indiqué.' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('datasets')
      .insert({
        user_id: user.id,
        name,
        file_name: fileName,
        columns: body.columns,
        row_count: rowCount,
        sample_data: sample as unknown as Record<string, unknown>,
        storage_table: null,
      })
      .select(
        'id, user_id, name, file_name, columns, row_count, sample_data, storage_table, created_at'
      )
      .single()

    if (error) {
      console.error('datasets POST', error)
      return NextResponse.json(
        { error: 'Impossible d’enregistrer le dataset.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ dataset: data }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
