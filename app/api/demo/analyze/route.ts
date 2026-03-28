/**
 * Analyse démo sans authentification — données depuis lib/demoData.ts.
 * Limite : 20 requêtes / IP / heure (mémoire process).
 * Historique conversationnel optionnel (texte, max 10 tours).
 */

import { NextResponse } from 'next/server'
import { analyzeData, type ChatHistoryTurn } from '@/lib/claude'
import { DEMO_COLUMNS, DEMO_DATA } from '@/lib/demoData'
import { consumeDemoRateLimit, getClientIp } from '@/lib/demoRateLimit'

type Body = {
  question?: string
  history?: unknown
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
    const ip = getClientIp(request)
    const limited = consumeDemoRateLimit(ip)
    if (!limited.ok) {
      return NextResponse.json(
        {
          error: `Trop de requêtes. Réessayez dans ${limited.retryAfterSec} secondes.`,
        },
        { status: 429 }
      )
    }

    let body: Body
    try {
      body = (await request.json()) as Body
    } catch {
      return NextResponse.json({ error: 'Corps JSON invalide.' }, { status: 400 })
    }

    const question = typeof body.question === 'string' ? body.question.trim() : ''
    const history = parseHistory(body.history)

    if (!question) {
      return NextResponse.json({ error: 'La question est requise.' }, { status: 400 })
    }

    try {
      const result = await analyzeData(
        DEMO_COLUMNS,
        DEMO_DATA,
        question,
        history.length ? history : undefined
      )
      return NextResponse.json({
        answer: result.answer,
        chart: result.chart,
      })
    } catch (e) {
      console.error('demo analyze', e)
      const msg = e instanceof Error ? e.message : 'Erreur lors de l’analyse.'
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
