'use client'

/**
 * Zone drag & drop + bouton Parcourir pour fichiers .csv / .xlsx / .xls.
 * Parse le fichier et appelle onFileParsed avec en-têtes, lignes et nom de fichier.
 */

import { useCallback, useRef, useState } from 'react'
import { MAX_FILE_BYTES, parseTabularFile } from '@/lib/parseFile'

const ACCEPT = '.csv,.xlsx,.xls'

type Props = {
  onFileParsed: (headers: string[], rows: unknown[][], fileName: string) => void
  onError: (message: string) => void
  disabled?: boolean
}

export default function FileUploader({ onFileParsed, onError, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [selectedName, setSelectedName] = useState<string | null>(null)
  const [parsing, setParsing] = useState(false)

  const processFile = useCallback(
    async (file: File) => {
      if (disabled) return

      const ext = file.name.split('.').pop()?.toLowerCase()
      if (!ext || !['csv', 'xlsx', 'xls'].includes(ext)) {
        onError('Format non supporté. Choisissez un fichier .csv, .xlsx ou .xls.')
        return
      }

      if (file.size > MAX_FILE_BYTES) {
        onError('Le fichier dépasse la taille maximale de 10 Mo.')
        return
      }

      if (file.size === 0) {
        onError('Le fichier est vide.')
        return
      }

      setParsing(true)
      setSelectedName(file.name)
      try {
        const { headers, rows } = await parseTabularFile(file)
        if (headers.length === 0 || rows.length === 0) {
          onError('Impossible de lire les données : fichier vide ou invalide.')
          setSelectedName(null)
          return
        }
        onFileParsed(headers, rows, file.name)
      } catch (e) {
        const msg =
          e instanceof Error ? e.message : 'Une erreur est survenue lors de la lecture du fichier.'
        onError(msg)
        setSelectedName(null)
      } finally {
        setParsing(false)
      }
    },
    [disabled, onError, onFileParsed]
  )

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) void processFile(file)
    e.target.value = ''
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) void processFile(file)
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const onDragLeave = () => setDragOver(false)

  return (
    <div className="w-full space-y-3">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={[
          'relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition-all duration-200',
          dragOver
            ? 'border-blue-600 bg-blue-50/80'
            : 'border-gray-300 bg-gray-50/50 hover:border-blue-400 hover:bg-blue-50/40',
          disabled ? 'pointer-events-none opacity-50' : '',
        ].join(' ')}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={onInputChange}
          disabled={disabled}
        />

        <svg
          className="mb-3 h-12 w-12 text-blue-600 opacity-80"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>

        <p className="text-center text-sm font-medium text-gray-800">
          Glissez-déposez un fichier ici
        </p>
        <p className="mt-1 text-center text-xs text-gray-500">ou cliquez pour parcourir</p>
        <p className="mt-3 text-xs text-gray-400">CSV, Excel (.xlsx, .xls) — max. 10 Mo</p>

        {parsing && (
          <p className="mt-4 text-sm font-medium text-blue-600">Analyse du fichier…</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            inputRef.current?.click()
          }}
          disabled={disabled || parsing}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm transition hover:border-blue-300 hover:bg-gray-50 disabled:opacity-50"
        >
          Parcourir
        </button>
        {selectedName && !parsing && (
          <span className="max-w-full truncate text-sm text-gray-600" title={selectedName}>
            Fichier : <span className="font-medium text-gray-900">{selectedName}</span>
          </span>
        )}
      </div>
    </div>
  )
}
