'use client'

import React, { useState } from 'react'
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameDay,
  isSameMonth,
  format,
  parseISO,
} from 'date-fns'
import { DailyBalance, Transaction } from '@/types'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { abbreviateNumber } from '@/lib/formatting'

interface SmartCalendarProps {
  dailyBalances: DailyBalance[]
  transactions: Transaction[]
  onDayClick: (date: Date, transactions: Transaction[]) => void
  currentMonth: Date
  onMonthChange: (date: Date) => void
}

export const SmartCalendar: React.FC<SmartCalendarProps> = ({
  dailyBalances,
  transactions,
  onDayClick,
  currentMonth,
  onMonthChange,
}) => {
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startDate = monthStart
  const endDate = monthEnd
  
  // Determine week days needed for calendar grid alignment
  const firstDayOfWeek = getDay(startDate)
  const paddingDays = Array(firstDayOfWeek).fill(null)
  const allDays = [...paddingDays, ...daysInMonth]

  // Find balance for a specific date
  const getBalanceForDate = (date: Date) => {
    return dailyBalances.find((b) => isSameDay(parseISO(b.date), date))
  }

  // Get transactions for a date
  const getTransactionsForDate = (date: Date) => {
    return transactions.filter((t) => isSameDay(parseISO(t.date), date))
  }

  // Determine visual indicator for a day
  const getDayIndicator = (balance: DailyBalance | undefined) => {
    if (!balance) return null
    if (balance.netFlow > 0)
      return <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
    if (balance.netFlow < 0)
      return <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
    return null
  }

  // Get background hint for positive/negative flow
  const getDayBackground = (balance: DailyBalance | undefined) => {
    if (!balance) return ''
    if (balance.netFlow > 0) return 'bg-emerald-50/30'
    if (balance.netFlow < 0) return 'bg-rose-50/30'
    return ''
  }

  const handlePrevMonth = () => {
    onMonthChange(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const handleNextMonth = () => {
    onMonthChange(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  return (
    <div className="w-full bg-white rounded-lg border border-slate-200/50 shadow-subtle p-xl">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-lg">
        <h2 className="text-lg font-semibold text-slate-900">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-sm">
          <button
            onClick={handlePrevMonth}
            className="p-sm hover:bg-slate-50 rounded-md transition-colors text-slate-600 hover:text-slate-900"
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-sm hover:bg-slate-50 rounded-md transition-colors text-slate-600 hover:text-slate-900"
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-xs mb-sm">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-slate-500 py-md"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-xs">
        {allDays.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="aspect-square" />
          }

          const balance = getBalanceForDate(day)
          const dayTransactions = getTransactionsForDate(day)
          const bgClass = getDayBackground(balance)

          return (
            <button
              key={day.toISOString()}
              onClick={() => onDayClick(day, dayTransactions)}
              className={`
                aspect-square p-sm rounded-md flex flex-col items-center justify-center
                border border-slate-200/30 transition-all duration-200
                hover:shadow-subtle hover:border-slate-300/50
                ${bgClass}
                ${
                  isSameDay(day, new Date())
                    ? 'ring-2 ring-slate-400 ring-offset-1'
                    : ''
                }
              `}
            >
              <span className="text-xs font-medium text-slate-700">
                {format(day, 'd')}
              </span>
              {balance && (
                <div className="mt-xs flex flex-col items-center gap-xs">
                  {getDayIndicator(balance)}
                  <span className="text-xs text-slate-500 whitespace-nowrap">
                    {balance.netFlow > 0 ? '+' : ''}
                    {abbreviateNumber(balance.netFlow)}₫
                  </span>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-xl mt-lg pt-lg border-t border-slate-200/50">
        <div className="flex items-center gap-sm text-xs text-slate-600">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Inflow</span>
        </div>
        <div className="flex items-center gap-sm text-xs text-slate-600">
          <div className="w-2 h-2 rounded-full bg-rose-500" />
          <span>Outflow</span>
        </div>
      </div>
    </div>
  )
}
