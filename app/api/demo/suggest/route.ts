/**
 * Suggestions démo sans authentification — schéma depuis lib/demoData.ts.
 * Limite : 20 requêtes / IP / heure (mémoire process, partagée avec /api/demo/analyze).
 * En cas de quota Gemini : 200 + suggestions statiques + avertissement (la démo reste utilisable).
 */

import { NextResponse } from 'next/server'
import { suggestQuestions } from '@/lib/claude'
import { DEMO_FALLBACK_SUGGESTIONS } from '@/lib/demoFallbackSuggestions'
import { isGeminiQuotaOrRateLimitError } from '@/lib/geminiErrors'
import { DEMO_COLUMNS } from '@/lib/demoData'
import { consumeDemoRateLimit, getClientIp } from '@/lib/demoRateLimit'

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const limited = consumeDemoRateLimit(ip)
    if (!limited.ok) {
      return NextResponse.json(
        {
          questions: DEMO_FALLBACK_SUGGESTIONS,
          fallback: true,
          warning:
            'Limite locale de démo atteinte. Suggestions par défaut — réessayez plus tard ou créez un compte.',
        },
        { status: 200 }
      )
    }

    try {
      const questions = await suggestQuestions(DEMO_COLUMNS)
      return NextResponse.json({ questions })
    } catch (e) {
      console.error('demo suggest', e)
      const quota = isGeminiQuotaOrRateLimitError(e)
      return NextResponse.json({
        questions: DEMO_FALLBACK_SUGGESTIONS,
        fallback: true,
        warning: quota
          ? 'Quota API Gemini atteint : suggestions par défaut. Vous pouvez toujours poser vos questions. Vérifiez votre quota sur Google AI Studio si besoin.'
          : 'Connexion au modèle impossible : suggestions par défaut affichées.',
      })
    }
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
