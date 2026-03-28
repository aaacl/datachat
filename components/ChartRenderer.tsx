'use client'

/**
 * Affiche un graphique Recharts (bar, line, pie, area) à partir d’une config Claude.
 * Titre, tooltip, animation 800 ms, hauteur 300 px.
 */

import type { ChartConfig } from '@/lib/types/dataset'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const PIE_COLORS = ['#2563EB', '#7C3AED', '#0D9488', '#F59E0B', '#EF4444']

type Props = { config: ChartConfig }

export default function ChartRenderer({ config }: Props) {
  const { type, title, data, xKey, yKey } = config

  return (
    <div className="w-full">
      <h3 className="mb-3 text-center text-base font-bold text-gray-900">{title}</h3>
      <div className="h-[300px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' && (
            <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={56} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar
                dataKey={yKey}
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                animationDuration={800}
              />
            </BarChart>
          )}

          {type === 'line' && (
            <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey={yKey}
                stroke="#2563EB"
                strokeWidth={2}
                dot={{ r: 4, fill: '#2563EB' }}
                activeDot={{ r: 6 }}
                animationDuration={800}
              />
            </LineChart>
          )}

          {type === 'pie' && (
            <PieChart margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <Pie
                data={data}
                dataKey={yKey}
                nameKey={xKey}
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
                animationDuration={800}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          )}

          {type === 'area' && (
            <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey={yKey}
                stroke="#2563EB"
                fill="#2563EB"
                fillOpacity={0.25}
                animationDuration={800}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
