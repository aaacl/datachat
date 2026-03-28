/**
 * Détection quota / erreurs Gemini et messages utilisateur en français.
 */

export function isGeminiQuotaOrRateLimitError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e)
  return /429|quota|Too Many Requests|RESOURCE_EXHAUSTED|exceeded your current quota|rate limit/i.test(
    msg
  )
}

/** Message court pour les réponses API JSON (pas le détail technique complet). */
export function friendlyGeminiErrorMessage(e: unknown): string {
  if (isGeminiQuotaOrRateLimitError(e)) {
    return 'Quota API Gemini atteint ou limite temporaire. Réessayez dans une minute. Vérifiez aussi votre plan sur Google AI Studio (facturation / quota).'
  }
  const msg = e instanceof Error ? e.message : 'Erreur inconnue.'
  if (msg.length > 200) {
    return `${msg.slice(0, 200)}…`
  }
  return msg
}
