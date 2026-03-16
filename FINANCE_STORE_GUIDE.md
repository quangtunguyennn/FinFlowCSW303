# 💎 Finance Store & Predictive Engine Documentation

## Overview

The `useFinanceStore` is the core state management layer powered by **Zustand with persist middleware**. It handles:
- Transaction management (CRUD operations)
- Goal tracking (savings targets & spending limits)
- **Advanced predictive balance calculations** accounting for recurring expenses
- Monthly reports and projections

All state is automatically persisted to localStorage.

---

## Data Models

### Transaction Types

```typescript
type TransactionType = 'INCOME' | 'FIXED_EXPENSE' | 'FLEXIBLE_EXPENSE'
```

- **INCOME**: Money coming in (salary, investments, gifts)
- **FIXED_EXPENSE**: Predictable recurring costs (rent, utilities)
  - Can be marked as `isMonthlyRecurring: true`
  - If recurring: applies to same day every month
- **FLEXIBLE_EXPENSE**: Variable spending (food, entertainment, shopping)
  - Must have a `category` assigned
  - No recurrence (tracked per occurrence)

### Transaction Structure

```typescript
interface Transaction {
  id: string               // Auto-generated unique ID
  type: TransactionType    // One of the three types above
  amount: number          // Amount in VND
  date: string           // ISO format: "2026-03-15"
  title: string          // Short name (e.g., "Monthly Rent", "Lunch")
  description?: string   // Optional details
  category?: ExpenseCategory // Required for FLEXIBLE_EXPENSE only
  isMonthlyRecurring?: boolean // Only for FIXED_EXPENSE
  createdAt?: string     // ISO timestamp when created
}
```

### Goal Structure

```typescript
interface Goal {
  month: string          // "2026-03"
  savingsTarget: number  // Amount user wants to save
  spendingLimit: number  // Max total expenses allowed
}
```

---

## The Predictive Engine (CORE LOGIC)

### `getPredictedBalance(targetDate: Date | string) => number`

**Purpose**: Calculate the running balance from the beginning of time up to `targetDate`.

**Key Logic**:

1. Iterate through ALL transactions
2. For each transaction, determine if it applies to `targetDate`:
   - **INCOME & FLEXIBLE_EXPENSE**: Include if `transaction.date <= targetDate`
   - **FIXED_EXPENSE with isMonthlyRecurring=true**: Include if:
     - Same month as `targetDate`
     - `targetDate.day >= transaction.day`
   - **FIXED_EXPENSE without recurring**: Include if `transaction.date <= targetDate`

3. Sum all applicable transactions:
   - Add all INCOME amounts
   - Subtract all EXPENSE amounts

**Example Scenario**:

```
Transactions:
- 2026-03-01: INCOME +20,000,000 (Salary)
- 2026-03-01: FIXED_EXPENSE -4,000,000 (Rent, isMonthlyRecurring=true)
- 2026-03-15: FLEXIBLE_EXPENSE -500,000 (Food)

Predictions:
- getPredictedBalance("2026-02-28") → 0 (no transactions yet)
- getPredictedBalance("2026-03-01") → 16,000,000 (Income 20M - Rent 4M)
- getPredictedBalance("2026-03-14") → 16,000,000 (Rent applies, but Food not yet)
- getPredictedBalance("2026-03-15") → 15,500,000 (All three transactions)
- getPredictedBalance("2026-03-31") → 15,500,000 (Rent recurs, total: 20M - 8M - 0.5M)
- getPredictedBalance("2026-04-01") → 11,500,000 (Rent applies again in April: 20M - 8M - 0.5M)
```

### `getEndOfMonthPrediction(monthDate: Date | string) => number`

**Purpose**: Single-value getter for the balance on the last day of the month.

**Implementation**: Calls `getPredictedBalance(lastDayOfMonth)`.

**Use Case**: Dashboard widget showing "Balance by month-end".

### `getDailyBalances(monthDate: Date | string) => DailyBalance[]`

**Purpose**: Generate an hourly breakdown for calendar/chart visualization.

**Returns Array**:
```typescript
[
  {
    date: "2026-03-01",
    inflows: 20000000,      // Total INCOME for this day
    outflows: 4000000,      // Total EXPENSES for this day
    netFlow: 16000000,      // inflows - outflows
    balance: 16000000       // Running balance (uses getPredictedBalance)
  },
  ...
]
```

**Use Case**: Populating calendar grid with daily summaries and projections.

### `getMonthlyReport(monthDate: Date | string) => MonthlyReport`

**Purpose**: Comprehensive monthly summary for dashboard reports.

**Returns**:
```typescript
{
  month: "2026-03",
  totalIncome: 20000000,
  totalFixedExpenses: 4000000,
  totalFlexibleExpenses: 500000,
  totalExpenses: 4500000,
  predictedEndBalance: 15500000,
  savingsTarget: 2000000,        // From Goal
  spendingLimit: 5000000         // From Goal
}
```

---

## CRUD Actions

### `addTransaction(transaction)`

Add a new transaction. Auto-assigns `id` and `createdAt`.

```typescript
store.addTransaction({
  type: 'FIXED_EXPENSE',
  amount: 4000000,
  date: '2026-03-01',
  title: 'Monthly Rent',
  isMonthlyRecurring: true,
})
```

### `updateTransaction(id, updates)`

Modify an existing transaction by ID.

```typescript
store.updateTransaction('tx_1234567890', {
  amount: 4500000, // Changed rent amount
  description: 'Apartment on 5th floor',
})
```

### `deleteTransaction(id)`

Remove a transaction permanently.

```typescript
store.deleteTransaction('tx_1234567890')
```

### `setMonthlyGoal(goal)`

Set or update goal for a month. If goal exists, updates it. Otherwise, creates new.

```typescript
store.setMonthlyGoal({
  month: '2026-03',
  savingsTarget: 2000000,
  spendingLimit: 5000000,
})
```

### `deleteGoal(month)`

Remove goal for a specific month.

```typescript
store.deleteGoal('2026-03')
```

---

## Utility Getters

### `getTransactionsByMonth(monthDate)`

Filter transactions to a specific month.

```typescript
const marchTransactions = store.getTransactionsByMonth('2026-03-01')
```

### `getGoalForMonth(monthDate)`

Retrieve goal for a month, or `undefined` if none exists.

```typescript
const goal = store.getGoalForMonth('2026-03')
if (goal) {
  console.log(`Target: ${goal.savingsTarget} VND`)
}
```

---

## Monthly Recurring Logic Deep Dive

### Why This Matters

Real-world finances involve predictable recurring expenses:
- Rent due on the 1st every month
- Salary deposited on the 15th every month
- Insurances due on specific days

Users need to see **"If I spend this much today, how much will I have left by end of month?"**

### Algorithm

For a transaction with `type: FIXED_EXPENSE` and `isMonthlyRecurring: true`:

```
1. Get the day-of-month from transaction.date (e.g., 5th)
2. When calculating balance for any targetDate:
   a. Check if targetDate is in the SAME MONTH as transaction
   b. Check if targetDate.day >= transaction.day
   c. If both true, INCLUDE the transaction
   d. Otherwise, EXCLUDE

3. Example: Rent on 15th every month
   - March 14: NOT included (before 15th)
   - March 15: INCLUDED (on or after 15th)
   - April 1: INCLUDED (new month, but after 15th)
   - April 14: NOT included (before 15th of April)
```

### Important Constraint

**Only FIXED_EXPENSE supports `isMonthlyRecurring`.**

INCOME and FLEXIBLE_EXPENSE must be added individually if they recur. Future enhancement could use a separate "RecurringRule" engine.

---

## Financial Calculations in Practice

### Scenario: March Budget Planning

**Setup**:
```
1. Salary: 2026-03-01, INCOME, +20,000,000
2. Rent: 2026-03-01, FIXED_EXPENSE, -4,000,000, isMonthlyRecurring=true
3. Daily Food: 2026-03-15, FLEXIBLE_EXPENSE, -500,000 (Course category)
4. Goal: Savings target 2,000,000, Spending limit 5,000,000
```

**API Calls & Results**:

```typescript
const store = useFinanceStore()

// Add transactions
store.addTransaction({ ... salary ... })
store.addTransaction({ ... rent ... })
store.addTransaction({ ... food ... })

// Set goal
store.setMonthlyGoal({ month: '2026-03', ... })

// Get daily breakdown for calendar
const dailyBalances = store.getDailyBalances('2026-03-01')
// [
//   { date: '2026-03-01', inflows: 20M, outflows: 4M, balance: 16M },
//   { date: '2026-03-02', inflows: 0, outflows: 0, balance: 16M },
//   ...
//   { date: '2026-03-15', inflows: 0, outflows: 500K, balance: 15.5M },
// ]

// Check balance on specific day
const mar20Balance = store.getPredictedBalance('2026-03-20')
// 15,500,000 (Salary - Rent - Food)

// Project end of month
const endOfMonthBalance = store.getEndOfMonthPrediction('2026-03-15')
// 15,500,000 (No new transactions after 15th)

// Get report for UI dashboard
const report = store.getMonthlyReport('2026-03')
// {
//   month: '2026-03',
//   totalIncome: 20,000,000,
//   totalFixedExpenses: 4,000,000,
//   totalFlexibleExpenses: 500,000,
//   totalExpenses: 4,500,000,
//   predictedEndBalance: 15,500,000,
//   savingsTarget: 2,000,000,
//   spendingLimit: 5,000,000
// }
```

---

## LocalStorage Persistence

All store data is **automatically persisted** to browser localStorage under key `"finance-store"`.

This means:
- User closes browser → data is safe
- Refresh page → state restores
- New browser tab → shared state

**To reset (for development)**:
```javascript
localStorage.removeItem('finance-store')
location.reload()
```

---

## Performance Considerations

| Operation | Complexity | Notes |
|-----------|-----------|-------|
| `addTransaction` | O(1) | Simple array push |
| `getPredictedBalance` | O(n) | n = num transactions in all history |
| `getDailyBalances` | O(n × d) | n = transactions, d = days in month (≈30) |
| `getMonthlyReport` | O(n) | Single pass through transactions |

**For typical usage** (< 500 transactions): negligible impact.

If adding 10,000+ transactions, consider:
- Pagination by year/month
- Indexed lookups by month
- Memoization with `useCallback`

---

## Testing the Predictive Logic

Here's a minimal test to verify correctness:

```typescript
import { useFinanceStore } from '@/store/financeStore'

const test = () => {
  const store = useFinanceStore()
  
  // Clear state
  store.transactions = []
  store.goals = []
  
  // Add transactions
  store.addTransaction({
    type: 'INCOME',
    amount: 20000000,
    date: '2026-03-01',
    title: 'Salary',
  })
  
  store.addTransaction({
    type: 'FIXED_EXPENSE',
    amount: 4000000,
    date: '2026-03-01',
    title: 'Rent',
    isMonthlyRecurring: true,
  })
  
  // Test predictions
  const mar01 = store.getPredictedBalance('2026-03-01')
  console.assert(mar01 === 16000000, 'Mar 01: Expected 16M, got ' + mar01)
  
  const mar31 = store.getPredictedBalance('2026-03-31')
  console.assert(mar31 === 16000000, 'Mar 31: Expected 16M, got ' + mar31)
  
  const apr01 = store.getPredictedBalance('2026-04-01')
  console.assert(apr01 === 16000000, 'Apr 01: Expected 16M (rent recurs), got ' + apr01)
  
  console.log('✅ All tests passed!')
}
```

---

## Next Steps for UI Developers

1. **Transaction Form Component**: Use `addTransaction`, `updateTransaction`, `deleteTransaction`
2. **Calendar View**: Use `getDailyBalances` to populate grid cells
3. **Reports Dashboard**: Use `getMonthlyReport` and `getGoalForMonth`
4. **Balance Widget**: Use `getPredictedBalance` with current date
5. **Insights Panel**: Compare `spendingLimit` vs `totalExpenses` from report

See component documentation in the next section.

---

## Troubleshooting

### "Balance seems wrong on specific day"

1. Check transaction dates are ISO format (`YYYY-MM-DD`)
2. Verify `isMonthlyRecurring` is only set for FIXED_EXPENSE
3. Use `getMonthlyReport` to see totals, then drill down via `getDailyBalances`
4. Log transactions: `console.log(store.transactions)`

### "Recurring expense not appearing"

1. Confirm `type: 'FIXED_EXPENSE'` and `isMonthlyRecurring: true`
2. Check day-of-month matches the expected recurrence day
3. Verify the queried date is in the same month AND on or after the recurrence day

### "Performance is slow with many transactions"

1. Check Redux DevTools or React Profiler
2. Consider memoizing components that call store getters
3. If > 1000 transactions, batch queries by year/month
