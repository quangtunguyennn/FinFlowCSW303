'use client'

import React from 'react'
import { DailyBalance } from '@/types'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { TrendingUp, AlertCircle } from 'lucide-react'
import { abbreviateNumber } from '@/lib/formatting'

interface ProjectionPanelProps {
  dailyBalances: DailyBalance[]
  currentBalance: number
  projectedEndBalance: number
  insights: string[]
}

export const ProjectionPanel: React.FC<ProjectionPanelProps> = ({
  dailyBalances,
  currentBalance,
  projectedEndBalance,
  insights,
}) => {
  // Prepare chart data with cleaner formatting
  const chartData = dailyBalances.map((balance) => ({
    date: format(balance.date, 'MMM d'),
    balance: balance.balance,
    fullDate: balance.date,
  }))

  // Calculate month-over-month change
  const monthChange = projectedEndBalance - currentBalance
  const isPositive = monthChange >= 0

  return (
    <div className="space-y-lg">
      {/* Current & Projected Balance Cards */}
      <div className="grid grid-cols-2 gap-lg">
        {/* Current Balance */}
        <div className="bg-white rounded-lg border border-slate-200/50 shadow-subtle p-lg">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-md">
            Current Balance
          </p>
          <p className="text-lg sm:text-xl font-semibold text-slate-900 truncate">
            {abbreviateNumber(currentBalance)}₫
          </p>
          <p className="text-xs text-slate-400 mt-md">Today&apos;s snapshot</p>
        </div>

        {/* Projected End Balance */}
        <div className="bg-white rounded-lg border border-slate-200/50 shadow-subtle p-lg">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-md">
            End of Month
          </p>
          <p className="text-lg sm:text-xl font-semibold text-slate-900 truncate">
            {abbreviateNumber(projectedEndBalance)}₫
          </p>
          <p
            className={`text-xs mt-md font-medium truncate ${
              isPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {isPositive ? '+' : ''} {abbreviateNumber(monthChange)}₫
          </p>
        </div>
      </div>

      {/* Prediction Chart */}
      <div className="bg-white rounded-lg border border-slate-200/50 shadow-subtle p-lg">
        <div className="flex items-center gap-sm mb-lg">
          <TrendingUp size={18} className="text-slate-600" />
          <h3 className="text-sm font-semibold text-slate-900">
            Monthly Cash Flow Projection
          </h3>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              interval={Math.floor(chartData.length / 4)}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              width={50}
              tickFormatter={(value) => `${abbreviateNumber(value)}₫`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '0.5rem',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              }}
              labelStyle={{ color: '#0f172a' }}
              formatter={(value) => [
                `${typeof value === 'number' ? abbreviateNumber(value) : value}₫`,
                'Balance',
              ]}
              cursor={false}
            />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#64748b"
              dot={false}
              strokeWidth={2}
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* AI Insights */}
      <div className="bg-slate-50/50 rounded-lg border border-slate-200/50 p-lg">
        <div className="flex items-center gap-sm mb-lg">
          <AlertCircle size={18} className="text-amber-600" />
          <h3 className="text-sm font-semibold text-slate-900">Insights & Tips</h3>
        </div>

        <ul className="space-y-md">
          {insights.map((insight, idx) => (
            <li key={idx} className="flex gap-md">
              <div className="w-1 h-1 bg-slate-400 rounded-full mt-1.5 flex-shrink-0" />
              <p className="text-sm text-slate-700 leading-relaxed">{insight}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
