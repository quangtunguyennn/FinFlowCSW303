'use client'

import React, { useState, useCallback, useEffect } from 'react'
import {
  Layout,
  SmartCalendar,
  ProjectionPanel,
  QuickActionButton,
  TransactionDrawer,
} from '@/components'
import {
  mockTransactions,
  mockCategories,
} from '@/lib/mock-data'
import { Transaction, DailyBalance } from '@/types'
import { useFinanceStore } from '@/store/financeStore'
import { isSameDay, format, parseISO } from 'date-fns'
import { abbreviateNumber } from '@/lib/formatting'

export default function Dashboard() {
  const [currentTab, setCurrentTab] = useState<'calendar' | 'insights' | 'settings'>('calendar')
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showDrawer, setShowDrawer] = useState(false)
  
  // Connect to Zustand store
  const store = useFinanceStore()

  // Clear localStorage and reset store on first load
  useEffect(() => {
    // Clear persisted store data to start fresh
    if (typeof window !== 'undefined') {
      localStorage.removeItem('finance-store')
    }
    // Reset store to empty state
    store.resetStore()
  }, [])

  // Initialize store with mock data on first load (disabled)
  useEffect(() => {
    // Mock data initialization disabled - starting with empty transactions
    // Uncomment the code below to re-enable mock data
    /*
    if (store.transactions.length === 0) {
      mockTransactions.forEach((tx) => {
        store.addTransaction({
          type: tx.type,
          amount: tx.amount,
          date: tx.date,
          title: tx.title,
          description: tx.description,
          category: tx.category,
          isMonthlyRecurring: tx.isMonthlyRecurring,
        })
      })
    }
    */
  }, [store])

  // Get daily balances for current month
  const dailyBalances = store.getDailyBalances(currentMonth)
  
  // Get current balance (last day of month)
  const currentBalance = dailyBalances[dailyBalances.length - 1]?.balance || 0
  const projectedEndBalance = store.getEndOfMonthPrediction(currentMonth)

  const handleDayClick = useCallback((date: Date) => {
    setSelectedDate(date)
    setShowDrawer(true)
  }, [])

  const handleAddTransaction = useCallback(
    (newTx: Omit<Transaction, 'id' | 'createdAt'>) => {
      store.addTransaction({
        type: newTx.type,
        amount: newTx.amount,
        date: newTx.date,
        title: newTx.title,
        description: newTx.description,
        category: newTx.category,
        isMonthlyRecurring: newTx.isMonthlyRecurring,
      })
    },
    [store]
  )

  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date)
  }

  // Get transactions for selected day
  const selectedDayTransactions = selectedDate
    ? store.transactions.filter((t) => isSameDay(parseISO(t.date), selectedDate))
    : []

  // Get predicted balance for selected day
  const predictedBalance = selectedDate ? store.getPredictedBalance(selectedDate) : 0

  // Get monthly report for insights
  const monthlyReport = store.getMonthlyReport(currentMonth)

  return (
    <Layout currentTab={currentTab} onTabChange={setCurrentTab}>
      {currentTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2xl">
          {/* Main Calendar - 70% width on desktop */}
          <div className="lg:col-span-2">
            <SmartCalendar
              dailyBalances={dailyBalances}
              transactions={store.transactions}
              onDayClick={handleDayClick}
              currentMonth={currentMonth}
              onMonthChange={handleMonthChange}
            />
          </div>

          {/* Projection Panel - 30% width on desktop */}
          <div className="lg:col-span-1">
            <ProjectionPanel
              dailyBalances={dailyBalances}
              currentBalance={currentBalance}
              projectedEndBalance={projectedEndBalance}
              insights={[]}
            />
          </div>
        </div>
      )}

      {currentTab === 'insights' && (
        <div className="bg-white rounded-lg border border-slate-200/50 shadow-subtle p-2xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-lg">Insights & Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-sm">
                Total Income
              </label>
              <p className="text-lg sm:text-2xl font-bold text-emerald-600 truncate">
                {abbreviateNumber(monthlyReport.totalIncome)}₫
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-sm">
                Total Expenses
              </label>
              <p className="text-lg sm:text-2xl font-bold text-rose-600 truncate">
                {abbreviateNumber(monthlyReport.totalExpenses)}₫
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-sm">
                Fixed Expenses
              </label>
              <p className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {abbreviateNumber(monthlyReport.totalFixedExpenses)}₫
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-sm">
                Flexible Expenses
              </label>
              <p className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {abbreviateNumber(monthlyReport.totalFlexibleExpenses)}₫
              </p>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-sm">
                Projected End Balance
              </label>
              <p className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                {abbreviateNumber(monthlyReport.predictedEndBalance)}₫
              </p>
            </div>
          </div>
        </div>
      )}

      {currentTab === 'settings' && (
        <div className="bg-white rounded-lg border border-slate-200/50 shadow-subtle p-2xl space-y-lg">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-lg">Settings</h2>
            <p className="text-slate-600 mb-lg">Manage your app data and settings</p>
          </div>

          <div className="border-t border-slate-200 pt-lg">
            <h3 className="text-lg font-semibold text-slate-900 mb-md">Data Management</h3>
            <p className="text-sm text-slate-600 mb-lg">
              Clear all transactions and goals to reset your data.
            </p>
            <button
              onClick={() => {
                if (confirm('Are you sure? This will delete all transactions and goals. This action cannot be undone.')) {
                  store.resetStore()
                  // Reload mock data
                  mockTransactions.forEach((tx) => {
                    store.addTransaction({
                      type: tx.type,
                      amount: tx.amount,
                      date: tx.date,
                      title: tx.title,
                      description: tx.description,
                      category: tx.category,
                      isMonthlyRecurring: tx.isMonthlyRecurring,
                    })
                  })
                  alert('Data has been cleared and reset to default!')
                }
              }}
              className="px-lg py-md bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition-colors"
            >
              Clear All Data
            </button>
          </div>

          <div className="border-t border-slate-200 pt-lg">
            <h3 className="text-lg font-semibold text-slate-900 mb-md">About</h3>
            <p className="text-sm text-slate-600">
              FinFlow v1.0<br />
              Built with Next.js, React, Zustand, and Tailwind CSS<br />
              Data is stored locally in your browser
            </p>
          </div>
        </div>
      )}

      {/* Transaction Detail Drawer */}
      <TransactionDrawer
        isOpen={showDrawer}
        date={selectedDate}
        transactions={selectedDayTransactions}
        predictedBalance={predictedBalance}
        onClose={() => setShowDrawer(false)}
      />

      {/* Floating Action Button */}
      <QuickActionButton
        categories={mockCategories}
        onAddTransaction={handleAddTransaction}
      />
    </Layout>
  )
}
