/**
 * ZUSTAND FINANCE STORE
 * Core state management with predictive balance calculations
 * Includes monthly recurring expense logic and end-of-month projections
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  FinanceStoreState,
  Transaction,
  Goal,
  MonthlyReport,
  DailyBalance,
} from '@/types'
import {
  parseISO,
  format,
  isAfter,
  isSameDay,
  isSameMonth,
  endOfMonth,
  startOfMonth,
  getDate,
  getDaysInMonth,
} from 'date-fns'

// ============================================================================
// TYPE DEFINITIONS FOR STORE ACTIONS & GETTERS
// ============================================================================

interface FinanceStoreAPI {
  // State
  transactions: Transaction[]
  goals: Goal[]
  currentBalance: number

  // CRUD Actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void
  updateTransaction: (
    id: string,
    updates: Partial<Omit<Transaction, 'id'>>
  ) => void
  deleteTransaction: (id: string) => void
  setMonthlyGoal: (goal: Goal) => void
  deleteGoal: (month: string) => void
  resetStore: () => void

  // Predictive Getters
  getPredictedBalance: (targetDate: Date | string) => number
  getEndOfMonthPrediction: (currentMonthDate: Date | string) => number
  getDailyBalances: (monthDate: Date | string) => DailyBalance[]
  getMonthlyReport: (monthDate: Date | string) => MonthlyReport

  // Utility Getters
  getTransactionsByMonth: (monthDate: Date | string) => Transaction[]
  getGoalForMonth: (monthDate: Date | string) => Goal | undefined
}

type FinanceStore = FinanceStoreState & FinanceStoreAPI

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Parse date string or Date object to ISO string (YYYY-MM-DD)
 */
const toISODate = (date: Date | string): string => {
  if (typeof date === 'string') return date
  return format(date, 'yyyy-MM-dd')
}

/**
 * Parse date string or Date object to Date
 */
const toDate = (date: Date | string): Date => {
  if (date instanceof Date) return date
  return parseISO(date)
}

/**
 * Get the last day of month for a given date
 */
const getLastDayOfMonth = (date: Date | string): Date => {
  return endOfMonth(toDate(date))
}

/**
 * Check if a transaction applies to a specific day (for daily flow calculation)
 * For FIXED_EXPENSE with isMonthlyRecurring=true: applies if day matches and date >= start date
 * For other transactions: applies only if exact date match
 */
const transactionAppliesToSpecificDay = (
  transaction: Transaction,
  specificDate: Date
): boolean => {
  const txDate = toDate(transaction.date)

  // For monthly recurring fixed expenses
  if (
    transaction.type === 'FIXED_EXPENSE' &&
    transaction.isMonthlyRecurring === true
  ) {
    // Must not start in the future
    if (isAfter(txDate, specificDate)) {
      return false
    }

    // Check if the day matches
    const txDay = getDate(txDate)
    const specificDay = getDate(specificDate)
    return specificDay === txDay
  }

  // For all other transactions, apply only on exact date match
  return isSameDay(txDate, specificDate)
}

/**
 * Check if a transaction applies to a target date
 * For FIXED_EXPENSE with isMonthlyRecurring=true:
 * - Applies from transaction date onwards
 * - In the transaction month: applies from txDate onwards
 * - In subsequent months: applies from the 1st of each month onwards (if target day >= tx day in that month)
 * For all other transactions:
 * - Include if transaction.date <= targetDate
 */
export const transactionAppliesToDate = (
  transaction: Transaction,
  targetDate: Date
): boolean => {
  const txDate = toDate(transaction.date)

  // For monthly recurring fixed expenses
  if (
    transaction.type === 'FIXED_EXPENSE' &&
    transaction.isMonthlyRecurring === true
  ) {
    // Recurring expense must not have started in the future
    if (isAfter(txDate, targetDate)) {
      return false
    }

    // Check if targetDate is in the same month as transaction date
    const txMonth = format(txDate, 'yyyy-MM')
    const targetMonth = format(targetDate, 'yyyy-MM')

    if (txMonth === targetMonth) {
      // Same month: apply from transaction date onwards
      return !isAfter(txDate, targetDate)
    } else {
      // Different month (must be after): apply if target day >= tx day
      const txDay = getDate(txDate)
      const targetDay = getDate(targetDate)
      return targetDay >= txDay
    }
  }

  // For all other transactions, use simple date comparison
  return !isAfter(txDate, targetDate)
}

/**
 * Count how many times a recurring transaction applies from its start date to target date
 * For FIXED_EXPENSE with isMonthlyRecurring=true: count monthly occurrences
 * For other transactions: return 1 if applies, 0 otherwise
 */
const countRecurringApplications = (
  transaction: Transaction,
  targetDate: Date
): number => {
  const txDate = toDate(transaction.date)

  // For monthly recurring fixed expenses
  if (
    transaction.type === 'FIXED_EXPENSE' &&
    transaction.isMonthlyRecurring === true
  ) {
    // If transaction is in the future, no applications
    if (isAfter(txDate, targetDate)) {
      return 0
    }

    // Count occurrences by iterating through months
    let count = 0
    const txYear = txDate.getFullYear()
    const txMonth = txDate.getMonth()
    const txDay = getDate(txDate)
    
    const targetYear = targetDate.getFullYear()
    const targetMonth = targetDate.getMonth()
    const targetDay = getDate(targetDate)

    // Iterate from transaction month/year to target month/year
    let currentYear = txYear
    let currentMonth = txMonth

    while (
      currentYear < targetYear ||
      (currentYear === targetYear && currentMonth <= targetMonth)
    ) {
      if (currentYear === txYear && currentMonth === txMonth) {
        // First month: always count (since we already checked !isAfter(txDate, targetDate))
        count++
      } else if (currentYear === targetYear && currentMonth === targetMonth) {
        // Last month: count only if target day >= tx day
        if (targetDay >= txDay) {
          count++
        }
      } else {
        // Middle months: always count
        count++
      }

      // Move to next month
      currentMonth++
      if (currentMonth > 11) {
        currentMonth = 0
        currentYear++
      }
    }

    return count
  }

  // For non-recurring transactions: apply once if date matches
  if (!isAfter(txDate, targetDate)) {
    return 1
  }
  return 0
}

// ============================================================================
// ZUSTAND STORE CREATION
// ============================================================================

export const useFinanceStore = create<FinanceStore>()(
  persist(
    (set, get) => ({
      // Initial State
      transactions: [],
      goals: [],
      currentBalance: 0,

      // ========================================================================
      // CRUD ACTIONS
      // ========================================================================

      addTransaction: (transaction) => {
        set((state) => {
          const newTransaction: Transaction = {
            ...transaction,
            id: `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            createdAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"),
          }

          return {
            transactions: [...state.transactions, newTransaction],
          }
        })
      },

      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id ? { ...tx, ...updates } : tx
          ),
        }))
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        }))
      },

      setMonthlyGoal: (goal) => {
        set((state) => {
          const existingGoalIndex = state.goals.findIndex(
            (g) => g.month === goal.month
          )

          let updatedGoals: Goal[]
          if (existingGoalIndex >= 0) {
            updatedGoals = [...state.goals]
            updatedGoals[existingGoalIndex] = goal
          } else {
            updatedGoals = [...state.goals, goal]
          }

          return { goals: updatedGoals }
        })
      },

      deleteGoal: (month) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.month !== month),
        }))
      },

      resetStore: () => {
        set(() => ({
          transactions: [],
          goals: [],
          currentBalance: 0,
        }))
      },

      // ========================================================================
      // PREDICTIVE GETTERS
      // ========================================================================

      /**
       * CORE PREDICTIVE ENGINE
       * Calculates running balance from beginning of time up to targetDate
       * Accounts for monthly recurring expenses (counts how many times they apply)
       *
       * Formula:
       *   balance = sum of all transactions that apply to targetDate
       *             (for recurring: multiply by number of applications)
       *
       * @param targetDate - The date to calculate balance for
       * @returns Predicted balance as of targetDate
       */
      getPredictedBalance: (targetDate: Date | string): number => {
        const { transactions } = get()
        const target = toDate(targetDate)

        let totalInflows = 0
        let totalOutflows = 0

        transactions.forEach((tx) => {
          // Count how many times this transaction applies
          const timesApplied = countRecurringApplications(tx, target)
          
          if (timesApplied === 0) {
            return
          }

          if (tx.type === 'INCOME') {
            totalInflows += tx.amount * timesApplied
          } else if (
            tx.type === 'FIXED_EXPENSE' ||
            tx.type === 'FLEXIBLE_EXPENSE'
          ) {
            totalOutflows += tx.amount * timesApplied
          }
        })

        return totalInflows - totalOutflows
      },

      /**
       * Calculate predicted balance on the last day of the month
       * This accounts for all transactions, including recurring ones
       *
       * @param currentMonthDate - Any date in the target month
       * @returns Predicted balance on last day of month
       */
      getEndOfMonthPrediction: (currentMonthDate: Date | string): number => {
        const { getPredictedBalance } = get()
        const lastDay = getLastDayOfMonth(currentMonthDate)
        return getPredictedBalance(lastDay)
      },

      /**
       * Get daily balances for all days in a given month
       * Useful for visual representations (charts, calendars)
       *
       * @param monthDate - Any date in the target month
       * @returns Array of daily balance objects for the month
       */
      getDailyBalances: (monthDate: Date | string): DailyBalance[] => {
        const { transactions, getPredictedBalance } = get()
        const month = toDate(monthDate)
        const startDay = startOfMonth(month)
        const lastDay = getLastDayOfMonth(month)
        const daysInMonth = getDaysInMonth(month)

        const dailyBalances: DailyBalance[] = []

        for (let day = 1; day <= daysInMonth; day++) {
          const currentDate = new Date(month.getFullYear(), month.getMonth(), day)
          const isoDate = toISODate(currentDate)

          // Get inflows and outflows for this specific day
          // Include both exact date matches and recurring fixed expenses that apply to this day
          let dayInflows = 0
          let dayOutflows = 0

          transactions.forEach((tx) => {
            if (transactionAppliesToSpecificDay(tx, currentDate)) {
              if (tx.type === 'INCOME') {
                dayInflows += tx.amount
              } else {
                dayOutflows += tx.amount
              }
            }
          })

          const dayNetFlow = dayInflows - dayOutflows
          const predictedBalance = getPredictedBalance(currentDate)

          dailyBalances.push({
            date: isoDate,
            inflows: dayInflows,
            outflows: dayOutflows,
            netFlow: dayNetFlow,
            balance: predictedBalance,
          })
        }

        return dailyBalances
      },

      /**
       * Generate comprehensive monthly report
       * Includes both actual transactions and recurring expenses
       *
       * @param monthDate - Any date in the target month
       * @returns MonthlyReport with income, expenses, and projections
       */
      getMonthlyReport: (monthDate: Date | string): MonthlyReport => {
        const { getTransactionsByMonth, getGoalForMonth, getEndOfMonthPrediction, transactions } =
          get()
        const month = toDate(monthDate)
        const monthISO = format(month, 'yyyy-MM')
        const lastDay = getLastDayOfMonth(month)

        const monthTransactions = getTransactionsByMonth(month)
        const goal = getGoalForMonth(month)

        let totalIncome = 0
        let totalFixed = 0
        let totalFlexible = 0

        // Sum transactions for this month
        monthTransactions.forEach((tx) => {
          if (tx.type === 'INCOME') {
            totalIncome += tx.amount
          } else if (tx.type === 'FIXED_EXPENSE') {
            totalFixed += tx.amount
          } else if (tx.type === 'FLEXIBLE_EXPENSE') {
            totalFlexible += tx.amount
          }
        })

        // Add recurring fixed expenses that apply to this month
        // (but aren't already counted in monthTransactions)
        transactions.forEach((tx) => {
          if (
            tx.type === 'FIXED_EXPENSE' &&
            tx.isMonthlyRecurring === true &&
            !monthTransactions.find((mtx) => mtx.id === tx.id)
          ) {
            // Check if this recurring expense applies to last day of month
            if (transactionAppliesToDate(tx, lastDay)) {
              totalFixed += tx.amount
            }
          }
        })

        const totalExpenses = totalFixed + totalFlexible
        const predictedEndBalance = getEndOfMonthPrediction(month)

        return {
          month: monthISO,
          totalIncome,
          totalFixedExpenses: totalFixed,
          totalFlexibleExpenses: totalFlexible,
          totalExpenses,
          predictedEndBalance,
          savingsTarget: goal?.savingsTarget,
          spendingLimit: goal?.spendingLimit,
        }
      },

      // ========================================================================
      // UTILITY GETTERS
      // ========================================================================

      /**
       * Get all transactions for a specific month
       */
      getTransactionsByMonth: (monthDate: Date | string): Transaction[] => {
        const { transactions } = get()
        const month = toDate(monthDate)

        return transactions.filter((tx) => {
          const txDate = toDate(tx.date)
          return isSameMonth(txDate, month)
        })
      },

      /**
       * Get goal for a specific month
       */
      getGoalForMonth: (monthDate: Date | string): Goal | undefined => {
        const { goals } = get()
        const monthISO = format(toDate(monthDate), 'yyyy-MM')

        return goals.find((g) => g.month === monthISO)
      },
    }),
    {
      name: 'finance-store',
      version: 1,
    }
  )
)

export default useFinanceStore
