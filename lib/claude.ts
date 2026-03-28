/**
 * Client Google Gemini : analyse de données et suggestions de questions.
 * Utilisable uniquement côté serveur (GEMINI_API_KEY).
 */

import { GoogleGenerativeAI } from '@google/generative-ai'
import { friendlyGeminiErrorMessage } from '@/lib/geminiErrors'
import type { AnalysisResult, ChartConfig, ColumnInfo } from '@/lib/types/dataset'

const MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite']
const MODEL = MODELS[0]
const MAX_TOKENS = 2000

/** Tours de conversation textuels (sans graphiques) pour le contexte du modèle. */
export type ChatHistoryTurn = {
  role: 'user' | 'assistant'
  content: string
}

function getGenAI(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY
  if (!key) {
    throw new Error('Clé API Gemini manquante (GEMINI_API_KEY).')
  }
  return new GoogleGenerativeAI(key)
}

/** Conversion sample_data (headers+rows ou tableau d’objets) → lignes pour les prompts. */
export function sampleDataToRecordRows(sample: unknown): Record<string, unknown>[] {
  if (!sample || typeof sample !== 'object') return []
  if (Array.isArray(sample)) {
    return sample.filter(
      (item): item is Record<string, unknown> =>
        item !== null && typeof item === 'object' && !Array.isArray(item)
    )
  }
  const obj = sample as Record<string, unknown>
  const headers = obj.headers
  const rows = obj.rows
  if (!Array.isArray(headers) || !Array.isArray(rows)) return []
  const headerList = headers.map((h) => String(h))
  return rows
    .filter((row): row is unknown[] => Array.isArray(row))
    .map((row) => {
      const rec: Record<string, unknown> = {}
      headerList.forEach((h, i) => {
        rec[h] = row[i]
      })
      return rec
    })
}

/** Extrait un objet JSON depuis la réponse (texte brut ou bloc markdown). */
function extractJsonObject(text: string): string {
  const trimmed = text.trim()
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(trimmed)
  if (fence) return fence[1].trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

/** Extrait un tableau JSON (suggestions). */
function extractJsonArray(text: string): string {
  const trimmed = text.trim()
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(trimmed)
  if (fence) return fence[1].trim()
  const start = trimmed.indexOf('[')
  const end = trimmed.lastIndexOf(']')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

function isChartType(t: string): t is ChartConfig['type'] {
  return t === 'bar' || t === 'line' || t === 'pie' || t === 'area'
}

function normalizeChart(raw: unknown): ChartConfig | null {
  if (raw === null || raw === undefined) return null
  if (typeof raw !== 'object' || raw === null) return null
  const o = raw as Record<string, unknown>
  const type = typeof o.type === 'string' ? o.type : ''
  if (!isChartType(type)) return null
  const title = typeof o.title === 'string' ? o.title : 'Graphique'
  const data = Array.isArray(o.data) ? (o.data as Array<Record<string, unknown>>) : []
  const xKey = typeof o.xKey === 'string' ? o.xKey : 'name'
  const yKey = typeof o.yKey === 'string' ? o.yKey : 'value'
  if (data.length === 0) return null
  return { type, title, data, xKey, yKey }
}

/** Formate l’historique pour le prompt (français, lignes Utilisateur / Assistant). */
function formatHistoryBlock(history: ChatHistoryTurn[] | undefined): string {
  if (!history?.length) return ''
  const lines = history.map((h) => {
    const label = h.role === 'user' ? 'Utilisateur' : 'Assistant'
    return `${label} : ${h.content}`
  })
  return `Historique de la conversation :\n${lines.join('\n')}\n\n`
}

/**
 * Analyse un jeu de données et répond à une question (JSON structuré).
 * @param history Derniers échanges textuels (sans graphiques), pour le suivi de conversation.
 */
export async function analyzeData(
  schema: ColumnInfo[],
  data: Record<string, unknown>[],
  question: string,
  history?: ChatHistoryTurn[]
): Promise<AnalysisResult> {
  const genAI = getGenAI()

  const systemPrompt = `Tu es un analyste de données expert. On te donne un dataset et une question.

Tu DOIS répondre UNIQUEMENT en JSON valide, sans texte avant ni après, sans markdown.

Format exact :
{
  "answer": "ta réponse en français, claire et utile",
  "chart": null
}

ou si un graphique aide :

{
  "answer": "ta réponse en français",
  "chart": {
    "type": "bar",
    "title": "titre du graphique",
    "data": [{"name": "...", "value": 123}],
    "xKey": "name",
    "yKey": "value"
  }
}

Règles :
- "chart" est null si aucun graphique n'est nécessaire.
- Si la question ne peut pas être répondue avec les données, explique-le poliment dans "answer" et mets "chart" à null.
- Types de graphique : "bar" pour comparer des catégories, "line" pour une évolution dans le temps, "pie" pour des proportions, "area" pour des volumes dans le temps.
- Les clés dans chaque objet de "data" doivent correspondre à xKey et yKey.
- Les valeurs numériques dans "data" doivent être des nombres quand c'est pertinent pour l'axe Y.
- Si un historique de conversation est fourni, tiens compte des échanges précédents pour interpréter la question actuelle (références, corrections, précisions).`

  const historyPart = formatHistoryBlock(history)

  const userContent = `${historyPart}Schéma des colonnes (JSON) :
${JSON.stringify(schema, null, 2)}

Données (échantillon, ${data.length} lignes) :
${JSON.stringify(data, null, 2)}

Question actuelle de l'utilisateur :
${question}`

  try {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: systemPrompt,
      generationConfig: { maxOutputTokens: MAX_TOKENS },
    })

    const result = await model.generateContent(userContent)
    const blockText = result.response.text()
    if (!blockText || !blockText.trim()) {
      throw new Error('Réponse vide du modèle.')
    }

    const rawJson = extractJsonObject(blockText)
    const parsed = JSON.parse(rawJson) as Record<string, unknown>

    const answer =
      typeof parsed.answer === 'string' && parsed.answer.trim()
        ? parsed.answer.trim()
        : 'Impossible de produire une réponse.'

    const chart = normalizeChart(parsed.chart)

    return { answer, chart }
  } catch (e) {
    console.error('analyzeData', e)
    if (e instanceof SyntaxError) {
      throw new Error('La réponse du modèle n’est pas un JSON valide.')
    }
    throw new Error(friendlyGeminiErrorMessage(e))
  }
}

/**
 * Propose 4 questions pertinentes à partir du schéma des colonnes.
 */
export async function suggestQuestions(schema: ColumnInfo[]): Promise<string[]> {
  const genAI = getGenAI()

  const systemPrompt = `Tu proposes des questions d'analyse de données en français.
Réponds UNIQUEMENT par un tableau JSON de exactement 4 chaînes, sans autre texte, sans markdown.
Exemple : ["Question 1 ?", "Question 2 ?", "Question 3 ?", "Question 4 ?"]`

  const userContent = `Schéma des colonnes :
${JSON.stringify(schema, null, 2)}

Propose 4 questions courtes et pertinentes qu'un utilisateur pourrait poser sur ces données.`

  try {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: systemPrompt,
      generationConfig: { maxOutputTokens: MAX_TOKENS },
    })

    const result = await model.generateContent(userContent)
    const blockText = result.response.text()
    if (!blockText || !blockText.trim()) {
      throw new Error('Réponse vide du modèle.')
    }

    const rawJson = extractJsonArray(blockText)
    const arr = JSON.parse(rawJson) as unknown
    if (!Array.isArray(arr)) {
      throw new Error('Format de suggestions invalide.')
    }

    const questions = arr
      .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
      .map((q) => q.trim())
      .slice(0, 4)

    const fallbackName = schema[0]?.name ?? 'données'
    while (questions.length < 4) {
      questions.push(`Quelles tendances observes-tu sur « ${fallbackName} » ?`)
    }

    return questions.slice(0, 4)
  } catch (e) {
    console.error('suggestQuestions', e)
    if (e instanceof SyntaxError) {
      throw new Error('La réponse du modèle n’est pas un JSON valide.')
    }
    throw new Error(friendlyGeminiErrorMessage(e))
  }
}
