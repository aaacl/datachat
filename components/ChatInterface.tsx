'use client'

/**
 * Chat BI : suggestions au chargement, bulles user/assistant, graphiques Recharts.
 * Envoie les 10 derniers messages texte comme historique à /api/analyze.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import ChartRenderer from '@/components/ChartRenderer'
import type { ChartConfig, ColumnInfo, Message } from '@/lib/types/dataset'

type Props = {
  datasetId: string
  datasetName: string
  columns: ColumnInfo[]
  rowCount: number
}

export default function ChatInterface({ datasetId, datasetName, columns, rowCount }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [suggestLoading, setSuggestLoading] = useState(true)
  const [suggestError, setSuggestError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    async function loadSuggestions() {
      setSuggestLoading(true)
      setSuggestError(null)
      try {
        const res = await fetch('/api/suggest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ datasetId }),
        })
        const json = (await res.json()) as { questions?: string[]; error?: string }
        if (cancelled) return
        if (!res.ok) {
          setSuggestError(json.error ?? 'Impossible de charger les suggestions.')
          setSuggestions([])
          return
        }
        if (Array.isArray(json.questions) && json.questions.length > 0) {
          setSuggestions(json.questions.slice(0, 4))
        }
      } catch {
        if (!cancelled) {
          setSuggestError('Erreur réseau lors du chargement des suggestions.')
          setSuggestions([])
        }
      } finally {
        if (!cancelled) setSuggestLoading(false)
      }
    }
    void loadSuggestions()
    return () => {
      cancelled = true
    }
  }, [datasetId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const sendQuestion = useCallback(
    async (question: string) => {
      const trimmed = question.trim()
      if (!trimmed || isLoading) return

      setInput('')

      let historyForApi: { role: 'user' | 'assistant'; content: string }[] = []
      setMessages((prev) => {
        historyForApi = prev.slice(-10).map(({ role, content }) => ({ role, content }))
        return [...prev, { role: 'user', content: trimmed }]
      })
      setIsLoading(true)

      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            datasetId,
            question: trimmed,
            history: historyForApi,
          }),
        })
        const json = (await res.json()) as {
          answer?: string
          chart?: ChartConfig | null
          error?: string
        }

        if (!res.ok) {
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: json.error ?? 'Une erreur est survenue.',
            },
          ])
          return
        }

        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: json.answer ?? '',
            chart: json.chart ?? null,
          },
        ])
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: 'Erreur réseau. Vérifiez votre connexion et réessayez.',
          },
        ])
      } finally {
        setIsLoading(false)
      }
    },
    [datasetId, isLoading]
  )

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void sendQuestion(input)
  }

  const showSuggestions = messages.length === 0 && !suggestLoading

  return (
    <div className="mt-6 flex min-h-[calc(100vh-10rem)] flex-col">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-800">
          {datasetName}
        </span>
        <span className="text-sm text-gray-500">
          {columns.length} colonne{columns.length > 1 ? 's' : ''} ·{' '}
          {rowCount.toLocaleString('fr-FR')} ligne{rowCount > 1 ? 's' : ''}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="min-h-[280px] flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-4">
          {suggestLoading && (
            <p className="text-center text-sm text-gray-500">Chargement des suggestions…</p>
          )}
          {suggestError && !suggestLoading && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{suggestError}</p>
          )}

          {showSuggestions && suggestions.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Questions suggérées :</p>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendQuestion(q)}
                    className="rounded-lg border border-[#2563EB] bg-white px-3 py-2 text-left text-sm text-[#2563EB] transition hover:bg-blue-50 disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[min(100%,42rem)] rounded-2xl px-4 py-3 text-sm shadow-sm transition ${
                  m.role === 'user'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F3F4F6] text-gray-900'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                {m.role === 'assistant' && m.chart && (
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <ChartRenderer config={m.chart} />
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1 rounded-2xl bg-[#F3F4F6] px-4 py-3">
                <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:-0.3s]" />
                <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:-0.15s]" />
                <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-gray-500" />
              </div>
            </div>
          )}

          <div ref={bottomRef} aria-hidden />
        </div>

        <form
          onSubmit={onSubmit}
          className="border-t border-gray-100 p-3 sm:p-4"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez une question sur vos données…"
              disabled={isLoading}
              className="min-h-[44px] flex-1 rounded-lg border border-gray-200 px-4 py-2 text-gray-900 shadow-sm transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/25 disabled:opacity-60"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#2563EB] px-5 text-white transition hover:bg-blue-700 disabled:opacity-50 sm:min-w-[52px]"
              aria-label="Envoyer"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
