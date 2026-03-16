/**
 * Core TypeScript Interfaces for Advanced Cash Flow Management
 * Principal-level type safety with financial domain expertise
 */

// ============================================================================
// TRANSACTION TYPES & CATEGORIES
// ============================================================================

export type TransactionType = 'INCOME' | 'FIXED_EXPENSE' | 'FLEXIBLE_EXPENSE'

export type ExpenseCategory =
  | 'Salary'
  | 'Investment'
  | 'Other Income'
  | 'Rent'
  | 'Utilities'
  | 'Course'
  | 'Food'
  | 'Entertainment'
  | 'Transport'
  | 'Healthcare'
  | 'Shopping'
  | 'Other Expense'

// ============================================================================
// CORE TRANSACTION INTERFACE
// ============================================================================

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  date: string // ISO format (YYYY-MM-DD)
  title: string
  description?: string
  category?: ExpenseCategory // Only applicable for FLEXIBLE_EXPENSE
  isMonthlyRecurring?: boolean // Only applicable for FIXED_EXPENSE
  createdAt?: string // ISO format
}

// ============================================================================
// GOALS INTERFACE
// ============================================================================

export interface Goal {
  month: string // e.g., '2026-03'
  savingsTarget: number
  spendingLimit: number
}

// ============================================================================
// BALANCE & PROJECTION TYPES
// ============================================================================

export interface DailyBalance {
  date: string // ISO format
  inflows: number
  outflows: number
  netFlow: number
  balance: number
}

export interface MonthlyReport {
  month: string // ISO format (YYYY-MM)
  totalIncome: number
  totalFixedExpenses: number
  totalFlexibleExpenses: number
  totalExpenses: number
  predictedEndBalance: number
  savingsTarget?: number
  spendingLimit?: number
}

// ============================================================================
// STORE STATE TYPE
// ============================================================================

export interface FinanceStoreState {
  transactions: Transaction[]
  goals: Goal[]
  currentBalance: number
}
