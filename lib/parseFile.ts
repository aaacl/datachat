/**
 * Parsing CSV / Excel côté navigateur (File API).
 * Détection de types sur les valeurs de colonnes.
 */

import Papa from 'papaparse'
import * as XLSX from 'xlsx'

export const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 Mo

export interface ParseResult {
  headers: string[]
  rows: unknown[][]
  types: ('number' | 'text' | 'date')[]
}

/** Détecte le type dominant d'une colonne à partir d'un échantillon de valeurs. */
export function detectColumnType(values: unknown[]): 'number' | 'text' | 'date' {
  const nonEmpty = values.filter(
    (v) => v !== null && v !== undefined && String(v).trim() !== ''
  )
  if (nonEmpty.length === 0) return 'text'

  let numberLike = 0
  let dateLike = 0

  for (const v of nonEmpty) {
    const raw = String(v).trim()

    if (isLikelyNumber(raw)) {
      numberLike++
      continue
    }
    if (isLikelyDate(raw)) {
      dateLike++
      continue
    }
  }

  const n = nonEmpty.length
  if (numberLike / n >= 0.85) return 'number'
  if (dateLike / n >= 0.6) return 'date'
  return 'text'
}

function isLikelyNumber(s: string): boolean {
  const normalized = s.replace(/\s/g, '').replace(',', '.')
  if (normalized === '' || normalized === '-' || normalized === '+') return false
  const n = Number(normalized)
  return !Number.isNaN(n) && Number.isFinite(n)
}

function isLikelyDate(s: string): boolean {
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return !Number.isNaN(Date.parse(s))
  if (/^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}/.test(s)) {
    const t = Date.parse(s)
    return !Number.isNaN(t)
  }
  const t = Date.parse(s)
  if (Number.isNaN(t)) return false
  const year = new Date(t).getFullYear()
  return year >= 1900 && year <= 2100
}

function inferTypesFromRows(headers: string[], rows: unknown[][]): ParseResult['types'] {
  return headers.map((_, colIndex) => {
    const colValues = rows.map((row) => row[colIndex])
    return detectColumnType(colValues)
  })
}

/** Parse un fichier CSV avec Papa Parse. */
export async function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<unknown[]>(file, {
      header: false,
      skipEmptyLines: 'greedy',
      encoding: 'UTF-8',
      complete: (results) => {
        try {
          const data = results.data as unknown[][]
          if (!data.length) {
            reject(new Error('Le fichier est vide.'))
            return
          }

          const rawHeader = data[0].map((h) => String(h ?? '').trim())
          if (rawHeader.every((h) => h === '')) {
            reject(new Error('Le fichier ne contient pas d’en-têtes valides.'))
            return
          }

          const headers = rawHeader.map((h, i) => (h === '' ? `colonne_${i + 1}` : h))

          const body = data
            .slice(1)
            .filter((row) =>
              Array.isArray(row) && row.some((cell) => String(cell ?? '').trim() !== '')
            )

          if (body.length === 0) {
            reject(new Error('Le fichier ne contient aucune ligne de données.'))
            return
          }

          const rows: unknown[][] = body.map((row) => {
            const arr = Array.isArray(row) ? row : []
            return headers.map((_, i) => arr[i] ?? '')
          })

          const types = inferTypesFromRows(headers, rows)
          resolve({ headers, rows, types })
        } catch (e) {
          reject(e instanceof Error ? e : new Error('Erreur lors de la lecture du CSV.'))
        }
      },
      error: (err) => {
        reject(new Error(err.message || 'Erreur lors du parsing CSV.'))
      },
    })
  })
}

/** Parse un fichier Excel (.xlsx, .xls) avec SheetJS. */
export async function parseExcel(file: File): Promise<ParseResult> {
  const buf = await file.arrayBuffer()
  const workbook = XLSX.read(buf, { type: 'array', cellDates: true })

  const firstName = workbook.SheetNames[0]
  if (!firstName) {
    throw new Error('Le classeur ne contient aucune feuille.')
  }

  const sheet = workbook.Sheets[firstName]
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
  }) as unknown[][]

  if (!matrix.length) {
    throw new Error('La feuille est vide.')
  }

  const rawHeader = matrix[0].map((h) => String(h ?? '').trim())
  if (rawHeader.every((h) => h === '')) {
    throw new Error('La feuille ne contient pas d’en-têtes valides.')
  }

  const headers = rawHeader.map((h, i) => (h === '' ? `colonne_${i + 1}` : h))

  const body = matrix
    .slice(1)
    .filter((row) =>
      Array.isArray(row) && row.some((cell) => String(cell ?? '').trim() !== '')
    )

  if (body.length === 0) {
    throw new Error('Aucune ligne de données sous les en-têtes.')
  }

  const rows: unknown[][] = body.map((row) => {
    const arr = Array.isArray(row) ? row : []
    return headers.map((_, i) => {
      const cell = arr[i]
      if (cell instanceof Date) return cell.toISOString().slice(0, 10)
      return cell ?? ''
    })
  })

  const types = inferTypesFromRows(headers, rows)
  return { headers, rows, types }
}

/** Choisit le parseur selon l’extension du fichier. */
export async function parseTabularFile(file: File): Promise<ParseResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'csv') return parseCSV(file)
  if (ext === 'xlsx' || ext === 'xls') return parseExcel(file)
  throw new Error('Format non supporté. Utilisez un fichier .csv, .xlsx ou .xls.')
}
