'use client'

import React, { useState } from 'react'
import { Transaction, TransactionType, ExpenseCategory } from '@/types'
import { Plus, X } from 'lucide-react'
import { format } from 'date-fns'

interface QuickActionButtonProps {
  categories: ExpenseCategory[]
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  categories,
  onAddTransaction,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'FLEXIBLE_EXPENSE' as TransactionType,
    date: format(new Date(), 'yyyy-MM-dd'),
    category: categories[0] || ('Food' as ExpenseCategory),
    isMonthlyRecurring: false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const transaction: Omit<Transaction, 'id' | 'createdAt'> = {
      title: formData.title,
      amount: parseFloat(formData.amount),
      type: formData.type,
      date: formData.date,
      category: formData.type === 'FLEXIBLE_EXPENSE' ? formData.category : undefined,
      isMonthlyRecurring: formData.type === 'FIXED_EXPENSE' ? formData.isMonthlyRecurring : undefined,
    }

    onAddTransaction(transaction)

    // Reset form
    setFormData({
      title: '',
      amount: '',
      type: 'FLEXIBLE_EXPENSE',
      date: format(new Date(), 'yyyy-MM-dd'),
      category: categories[0] || ('Food' as ExpenseCategory),
      isMonthlyRecurring: false,
    })
    setIsOpen(false)
  }

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-2xl right-2xl bg-slate-900 hover:bg-slate-800 text-white rounded-full p-lg shadow-md transition-all duration-200 hover:scale-110 active:scale-95 z-40"
        aria-label="Add new transaction"
      >
        <Plus size={24} />
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
          onClick={() => setIsOpen(false)}
        >
          {/* Modal Card */}
          <div
            className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-lg shadow-md p-2xl sm:p-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-lg">
              <h2 className="text-lg font-semibold text-slate-900">Record Flow</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-xs hover:bg-slate-100 rounded-md transition-colors"
                aria-label="Close"
              >
                <X size={20} className="text-slate-600" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-lg">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">
                  Title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Grocery shopping, Salary..."
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                  className="w-full px-md py-sm border border-slate-200 rounded-md text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">
                  Amount (VND)
                </label>
                <div className="flex items-center">
                  <span className="text-lg font-semibold text-slate-600">₫</span>
                  <input
                    type="number"
                    placeholder="0"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    step="1000"
                    min="0"
                    required
                    className="flex-1 ml-md px-md py-sm border border-slate-200 rounded-md text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                  />
                </div>
              </div>

              {/* Transaction Type */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">
                  Type
                </label>
                <div className="flex gap-md">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'INCOME' })}
                    className={`flex-1 py-md px-lg rounded-md font-medium transition-colors ${
                      formData.type === 'INCOME'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'FIXED_EXPENSE' })}

                    className={`flex-1 py-md px-lg rounded-md font-medium transition-colors ${
                      formData.type === 'FIXED_EXPENSE'
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Fixed Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'FLEXIBLE_EXPENSE' })}
                    className={`flex-1 py-md px-lg rounded-md font-medium transition-colors ${
                      formData.type === 'FLEXIBLE_EXPENSE'
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Flex Expense
                  </button>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  required
                  className="w-full px-md py-sm border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                />
              </div>

              {/* Category - only for flexible expenses */}
              {formData.type === 'FLEXIBLE_EXPENSE' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-md">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as ExpenseCategory })
                    }
                    className="w-full px-md py-sm border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Monthly Recurring - only for fixed expenses */}
              {formData.type === 'FIXED_EXPENSE' && (
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="recurring"
                    checked={formData.isMonthlyRecurring}
                    onChange={(e) =>
                      setFormData({ ...formData, isMonthlyRecurring: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-slate-600 focus:ring-slate-300"
                  />
                  <label htmlFor="recurring" className="ml-md text-sm text-slate-700">
                    Recurs every month on this day
                  </label>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-md px-lg rounded-md transition-colors"
              >
                Record Flow
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
