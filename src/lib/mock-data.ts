/**
 * Mock Data Generator
 * Creates realistic cash flow scenarios for testing the predictive engine
 * Data uses new transaction types: INCOME, FIXED_EXPENSE, FLEXIBLE_EXPENSE
 */

import { Transaction, ExpenseCategory } from '@/types'
import { startOfMonth, format, addDays, subDays } from 'date-fns'

const now = new Date()
const monthStart = startOfMonth(now)

/**
 * Mock transaction categories
 */
export const mockCategories: ExpenseCategory[] = [
  'Food',
  'Entertainment',
  'Transport',
  'Healthcare',
  'Shopping',
  'Course',
  'Utilities',
  'Other Expense',
]

/**
 * Generate realistic mock transactions for testing
 * Demonstrates all transaction types and recurring logic
 */
function generateMockTransactions(): Omit<Transaction, 'id' | 'createdAt'>[] {
  return [
    // ========== INCOME TRANSACTIONS ==========
    {
      type: 'INCOME',
      amount: 20_000_000,
      date: format(addDays(monthStart, 0), 'yyyy-MM-dd'),
      title: 'Monthly Salary',
      description: 'Regular monthly salary',
    },
    {
      type: 'INCOME',
      amount: 2_000_000,
      date: format(addDays(monthStart, 14), 'yyyy-MM-dd'),
      title: 'Freelance Project Payment',
      description: 'Web design project',
    },

    // ========== FIXED EXPENSES (with recurring) ==========
    // Rent - 5,000,000 VND on the 1st every month
    {
      type: 'FIXED_EXPENSE',
      amount: 5_000_000,
      date: format(addDays(monthStart, 0), 'yyyy-MM-dd'),
      title: 'Monthly Rent',
      description: 'Apartment rental - District 1',
      isMonthlyRecurring: true,
    },
    // Utilities - 1,200,000 VND on the 10th every month
    {
      type: 'FIXED_EXPENSE',
      amount: 1_200_000,
      date: format(addDays(monthStart, 9), 'yyyy-MM-dd'),
      title: 'Utilities Bill',
      description: 'Electricity, water, internet',
      isMonthlyRecurring: true,
    },
    // Course/Education - 2,000,000 VND on the 20th every month
    {
      type: 'FIXED_EXPENSE',
      amount: 2_000_000,
      date: format(addDays(monthStart, 19), 'yyyy-MM-dd'),
      title: 'Online Course Subscription',
      description: 'Professional development',
      isMonthlyRecurring: true,
    },

    // ========== FLEXIBLE EXPENSES ==========
    // Food expenses
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 800_000,
      date: format(addDays(monthStart, 3), 'yyyy-MM-dd'),
      title: 'Groceries',
      category: 'Food',
    },
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 500_000,
      date: format(addDays(monthStart, 7), 'yyyy-MM-dd'),
      title: 'Restaurant Lunch',
      category: 'Food',
    },
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 600_000,
      date: format(addDays(monthStart, 15), 'yyyy-MM-dd'),
      title: 'Weekly Groceries',
      category: 'Food',
    },

    // Entertainment
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 300_000,
      date: format(addDays(monthStart, 12), 'yyyy-MM-dd'),
      title: 'Movie Tickets',
      category: 'Entertainment',
    },
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 1_500_000,
      date: format(addDays(monthStart, 22), 'yyyy-MM-dd'),
      title: 'Concert',
      category: 'Entertainment',
    },

    // Transport
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 400_000,
      date: format(addDays(monthStart, 5), 'yyyy-MM-dd'),
      title: 'Gas',
      category: 'Transport',
    },
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 200_000,
      date: format(addDays(monthStart, 18), 'yyyy-MM-dd'),
      title: 'Taxi',
      category: 'Transport',
    },

    // Healthcare
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 800_000,
      date: format(addDays(monthStart, 10), 'yyyy-MM-dd'),
      title: 'Doctor Appointment',
      category: 'Healthcare',
    },

    // Shopping
    {
      type: 'FLEXIBLE_EXPENSE',
      amount: 1_200_000,
      date: format(addDays(monthStart, 20), 'yyyy-MM-dd'),
      title: 'New Clothes',
      category: 'Shopping',
    },
  ]
}

// Initialize mock data
export const mockTransactions = generateMockTransactions()

/**
 * Mock categories for UI dropdowns
 * These match the ExpenseCategory type
 */
export const categoryOptions: { label: string; value: ExpenseCategory }[] = [
  { label: 'Food & Dining', value: 'Food' },
  { label: 'Entertainment', value: 'Entertainment' },
  { label: 'Transport', value: 'Transport' },
  { label: 'Healthcare', value: 'Healthcare' },
  { label: 'Shopping', value: 'Shopping' },
  { label: 'Online Courses', value: 'Course' },
  { label: 'Utilities', value: 'Utilities' },
  { label: 'Other', value: 'Other Expense' },
]
