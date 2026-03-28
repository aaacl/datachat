/** Types partagés pour la table `datasets`, les payloads API et l’analyse Claude. */

export type ColumnType = 'number' | 'text' | 'date'

export interface DatasetColumn {
  name: string
  type: ColumnType
}

/** Alias pour les prompts Claude (schéma des colonnes). */
export type ColumnInfo = DatasetColumn

/** Contenu stocké en JSONB dans `sample_data` */
export interface SampleDataPayload {
  headers: string[]
  rows: unknown[][]
}

export interface DatasetRow {
  id: string
  user_id: string
  name: string
  file_name: string
  columns: DatasetColumn[]
  row_count: number
  sample_data: SampleDataPayload
  storage_table: string | null
  created_at: string
}

/** Configuration graphique renvoyée par Claude (Recharts). */
export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'area'
  title: string
  data: Array<Record<string, unknown>>
  xKey: string
  yKey: string
}

/** Résultat de l’analyse Claude. */
export interface AnalysisResult {
  answer: string
  chart: ChartConfig | null
}

/** Message dans l’interface de chat. */
export interface Message {
  role: 'user' | 'assistant'
  content: string
  chart?: ChartConfig | null
}
