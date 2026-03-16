'use client'

import React, { useState } from 'react'
import { Transaction, TransactionType, ExpenseCategory } from '@/types'
import { X, TrendingUp, TrendingDown, Edit2, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { useFinanceStore } from '@/store/financeStore'

interface TransactionDrawerProps {
  isOpen: boolean
  date: Date | null
  transactions: Transaction[]
  predictedBalance: number
  onClose: () => void
}

export const TransactionDrawer: React.FC<TransactionDrawerProps> = ({
  isOpen,
  date,
  transactions,
  predictedBalance,
  onClose,
}) => {
  const store = useFinanceStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [editFormData, setEditFormData] = useState<any>(null)
  const categories = ['Food', 'Entertainment', 'Transport', 'Healthcare', 'Shopping', 'Utilities'] as ExpenseCategory[]
  if (!isOpen || !date) return null

  const incomeTransactions = transactions.filter((t) => t.type === 'INCOME')
  const expenseTransactions = transactions.filter(
    (t) => t.type === 'FIXED_EXPENSE' || t.type === 'FLEXIBLE_EXPENSE'
  )
  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0)

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-lg z-50 overflow-y-auto animate-slide-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200/50 p-lg flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {format(date, 'EEEE, MMMM d')}
            </h2>
            <p className="text-xs text-slate-500 mt-xs">
              {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-sm hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Close"
          >
            <X size={20} className="text-slate-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-lg space-y-lg">
          {/* Predicted Balance Card */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-lg">
            <p className="text-xs font-medium text-slate-600 uppercase tracking-wide mb-sm">Số dư dự báo</p>
            <p className="text-3xl font-bold text-slate-900">
              {predictedBalance.toLocaleString('vi-VN')} ₫
            </p>
            <p className="text-xs text-slate-500 mt-sm">Balance up to this date</p>
          </div>

          {transactions.length === 0 ? (
            <div className="text-center py-xl">
              <p className="text-sm text-slate-500">No transactions on this day</p>
            </div>
          ) : (
            <>
              {/* Summary */}
              {(incomeTransactions.length > 0 || expenseTransactions.length > 0) && (
                <div className="grid grid-cols-2 gap-md bg-slate-50 rounded-lg p-md">
                  {incomeTransactions.length > 0 && (
                    <div>
                      <p className="text-xs text-slate-500 mb-xs">Inflows</p>
                      <p className="text-lg font-semibold text-emerald-600">
                        +${totalIncome.toFixed(2)}
                      </p>
                    </div>
                  )}
                  {expenseTransactions.length > 0 && (
                    <div>
                      <p className="text-xs text-slate-500 mb-xs">Outflows</p>
                      <p className="text-lg font-semibold text-rose-600">
                        -${totalExpense.toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Income Transactions */}
              {incomeTransactions.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-md">
                    Inflows
                  </h3>
                  <div className="space-y-md">
                    {incomeTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-start justify-between p-md border border-emerald-200/50 bg-emerald-50/30 rounded-lg group hover:bg-emerald-50/60 transition-colors"
                      >
                        <div className="flex items-start gap-md flex-1">
                          <TrendingUp
                            size={18}
                            className="text-emerald-600 mt-xs flex-shrink-0"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-900">
                              {transaction.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-xs">
                              {transaction.description || 'Income'}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-sm">
                          <p className="text-sm font-semibold text-emerald-600 whitespace-nowrap">
                            +{transaction.amount.toLocaleString('vi-VN')} ₫
                          </p>
                          <div className="flex gap-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setEditingId(transaction.id)
                                setEditFormData({ ...transaction })
                              }}
                              className="p-xs hover:bg-emerald-200 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={14} className="text-emerald-700" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(transaction.id)}
                              className="p-xs hover:bg-red-200 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} className="text-red-700" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Expense Transactions */}
              {expenseTransactions.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-md">
                    Outflows
                  </h3>
                  <div className="space-y-md">
                    {expenseTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-start justify-between p-md border border-rose-200/50 bg-rose-50/30 rounded-lg group hover:bg-rose-50/60 transition-colors"
                      >
                        <div className="flex items-start gap-md flex-1">
                          <TrendingDown
                            size={18}
                            className="text-rose-600 mt-xs flex-shrink-0"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-900">
                              {transaction.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-xs">
                              {transaction.category || transaction.description || 'Expense'}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-sm">
                          <p className="text-sm font-semibold text-rose-600 whitespace-nowrap">
                            -{transaction.amount.toLocaleString('vi-VN')} ₫
                          </p>
                          <div className="flex gap-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setEditingId(transaction.id)
                                setEditFormData({ ...transaction })
                              }}
                              className="p-xs hover:bg-rose-200 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={14} className="text-rose-700" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(transaction.id)}
                              className="p-xs hover:bg-red-200 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} className="text-red-700" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingId && editFormData && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-md"
          onClick={() => {
            setEditingId(null)
            setEditFormData(null)
          }}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-md w-full p-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-lg">
              <h2 className="text-lg font-semibold text-slate-900">Edit Transaction</h2>
              <button
                onClick={() => {
                  setEditingId(null)
                  setEditFormData(null)
                }}
                className="p-xs hover:bg-slate-100 rounded-md"
              >
                <X size={20} className="text-slate-600" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                store.updateTransaction(editingId, {
                  title: editFormData.title,
                  amount: parseFloat(editFormData.amount),
                  type: editFormData.type,
                  date: editFormData.date,
                  description: editFormData.description,
                  category: editFormData.type === 'FLEXIBLE_EXPENSE' ? editFormData.category : undefined,
                  isMonthlyRecurring: editFormData.type === 'FIXED_EXPENSE' ? editFormData.isMonthlyRecurring : undefined,
                })
                setEditingId(null)
                setEditFormData(null)
              }}
              className="space-y-lg"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">Title</label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full px-md py-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">Amount (VND)</label>
                <input
                  type="number"
                  value={editFormData.amount}
                  onChange={(e) => setEditFormData({ ...editFormData, amount: e.target.value })}
                  className="w-full px-md py-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-md">Date</label>
                <input
                  type="date"
                  value={editFormData.date}
                  onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                  className="w-full px-md py-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                  required
                />
              </div>

              {editFormData.type === 'FLEXIBLE_EXPENSE' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-md">Category</label>
                  <select
                    value={editFormData.category || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="w-full px-md py-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-300 bg-slate-50"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editFormData.type === 'FIXED_EXPENSE' && (
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="recurring-edit"
                    checked={editFormData.isMonthlyRecurring || false}
                    onChange={(e) => setEditFormData({ ...editFormData, isMonthlyRecurring: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <label htmlFor="recurring-edit" className="ml-md text-sm text-slate-700">
                    Recurs every month
                  </label>
                </div>
              )}

              <div className="flex gap-md">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setEditFormData(null)
                  }}
                  className="flex-1 px-lg py-md bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-lg py-md bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-md transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-md"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-sm w-full p-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-slate-900 mb-md">Delete Transaction?</h2>
            <p className="text-sm text-slate-600 mb-lg">
              This action cannot be undone. The transaction will be permanently deleted.
            </p>
            <div className="flex gap-md">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-lg py-md bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  store.deleteTransaction(deleteConfirm)
                  setDeleteConfirm(null)
                }}
                className="flex-1 px-lg py-md bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }

        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </>
  )
}
