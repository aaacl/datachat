'use client'

/**
 * Démo publique : chat sur données fictives sans inscription (API /api/demo/*).
 */

import Link from 'next/link'
import DemoChatInterface from '@/components/DemoChatInterface'
import {
  DEMO_COLUMNS,
  DEMO_DATASET_NAME,
  DEMO_ROW_COUNT,
} from '@/lib/demoData'

export default function DemoPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F9FAFB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-indigo-950">
            <span className="mr-2 rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
              Mode démo
            </span>
            Données fictives — aucune inscription requise.
          </p>
          <Link
            href="/signup"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Analyser mes propres données →
          </Link>
        </div>

        <DemoChatInterface
          datasetName={DEMO_DATASET_NAME}
          columns={DEMO_COLUMNS}
          rowCount={DEMO_ROW_COUNT}
        />
      </div>
    </div>
  )
}
