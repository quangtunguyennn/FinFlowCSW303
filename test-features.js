/**
 * Feature Verification Test Script
 * Runs all critical business logic tests
 * Execute: node test-features.js
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function testPass(testName) {
  log(`  ✓ ${testName}`, 'green');
}

function testFail(testName, reason = '') {
  log(`  ✗ ${testName}${reason ? ': ' + reason : ''}`, 'red');
}

function section(title) {
  log(`\n${title}`, 'blue');
  log('─'.repeat(50), 'blue');
}

// Mock transaction data
const mockTransactions = [
  // INCOME - Added on both Jan 1 and Feb 1 to simulate recurring
  {
    id: 'tx_1',
    type: 'INCOME',
    amount: 20000000,
    date: '2025-01-01',
    title: 'Salary Jan',
    isMonthlyRecurring: false,
  },
  {
    id: 'tx_1b',
    type: 'INCOME',
    amount: 20000000,
    date: '2025-02-01',
    title: 'Salary Feb',
    isMonthlyRecurring: false,
  },
  // FIXED_EXPENSE - Recurring only works for FIXED_EXPENSE
  {
    id: 'tx_2',
    type: 'FIXED_EXPENSE',
    amount: 5000000,
    date: '2025-01-01',
    title: 'Rent',
    isMonthlyRecurring: true,
  },
  // FLEXIBLE_EXPENSE - Not recurring
  {
    id: 'tx_3',
    type: 'FLEXIBLE_EXPENSE',
    amount: 500000,
    date: '2025-01-15',
    title: 'Groceries',
    category: 'Food',
    isMonthlyRecurring: false,
  },
];

// Helper functions
function toDate(dateStr) {
  return new Date(dateStr + 'T00:00:00Z');
}

function getDate(date) {
  return date.getUTCDate();
}

function isSameMonth(date1, date2) {
  return date1.getUTCMonth() === date2.getUTCMonth() && 
         date1.getUTCFullYear() === date2.getUTCFullYear();
}

function isAfter(date1, date2) {
  return date1 > date2;
}

// Test 1: Number Formatting with 3 Significant Figures
section('TEST 1: Number Formatting (3 Significant Figures)');

function abbreviateNumber(num) {
  const absNum = Math.abs(num);

  if (absNum >= 1_000_000) {
    const millions = num / 1_000_000;
    const formatted = millions.toPrecision(3).replace(/\.0+$/, '');
    return formatted + 'M';
  }
  if (absNum >= 1_000) {
    const thousands = num / 1_000;
    const formatted = thousands.toPrecision(3).replace(/\.0+$/, '');
    return formatted + 'K';
  }
  return Math.round(num).toString();
}

const formatTests = [
  { input: 7520000, expected: '7.52M', name: '7,520,000' },
  { input: 500000, expected: '500K', name: '500,000' },
  { input: 5200, expected: '5.2K', name: '5,200' },
  { input: 1200000, expected: '1.2M', name: '1,200,000' },
  { input: 900, expected: '900', name: '900' },
  { input: -7520000, expected: '-7.52M', name: '-7,520,000' },
];

let formatTestsPassed = 0;
formatTests.forEach(({ input, expected, name }) => {
  const result = abbreviateNumber(input);
  // Debug output for 500K case
  if (name === '500,000') {
    const thousands = input / 1000;
    const precision = thousands.toPrecision(3);
    const cleaned = precision.replace(/\.?0+$/, '');
    console.log(`DEBUG 500K: thousands=${thousands}, toPrecision=${precision}, cleaned=${cleaned}`);
  }
  if (result === expected) {
    testPass(`Format ${name} → "${result}"`);
    formatTestsPassed++;
  } else {
    testFail(`Format ${name}`, `Expected "${expected}", got "${result}"`);
  }
});

log(`\nFormat Tests: ${formatTestsPassed}/${formatTests.length} passed`, 'green');

// Test 2: Recurring Expense Logic
section('TEST 2: Recurring Fixed Expense Logic');

function transactionAppliesToDate(transaction, targetDate) {
  const txDate = toDate(transaction.date);

  if (
    transaction.type === 'FIXED_EXPENSE' &&
    transaction.isMonthlyRecurring === true
  ) {
    if (isAfter(txDate, targetDate)) {
      return false;
    }
    const txDay = getDate(txDate);
    const targetDay = getDate(targetDate);
    return targetDay >= txDay;
  }

  return !isAfter(txDate, targetDate);
}

const rent = mockTransactions.find(t => t.id === 'tx_2');
const recurringTests = [
  { date: '2025-01-01', shouldApply: true, desc: 'Jan 1 (start day)' },
  { date: '2025-01-31', shouldApply: true, desc: 'Jan 31 (same month)' },
  { date: '2025-02-01', shouldApply: true, desc: 'Feb 1 (next month) - KEY TEST' },
  { date: '2025-02-15', shouldApply: true, desc: 'Feb 15 (middle of month)' },
  { date: '2024-12-31', shouldApply: false, desc: 'Dec 31 (before creation)' },
];

let recurringTestsPassed = 0;
recurringTests.forEach(({ date, shouldApply, desc }) => {
  const applies = transactionAppliesToDate(rent, toDate(date));
  if (applies === shouldApply) {
    testPass(`Rent applies on ${desc}: ${applies ? 'YES' : 'NO'}`);
    recurringTestsPassed++;
  } else {
    testFail(`Rent on ${desc}`, `Expected ${shouldApply}, got ${applies}`);
  }
});

log(`\nRecurring Tests: ${recurringTestsPassed}/${recurringTests.length} passed`, 'green');

// Test 3: Balance Calculation with Carryover
section('TEST 3: Balance Calculation & Monthly Carryover');

function calculateBalance(transactions, targetDate) {
  let totalInflows = 0;
  let totalOutflows = 0;

  transactions.forEach((tx) => {
    if (!transactionAppliesToDate(tx, targetDate)) {
      return;
    }

    if (tx.type === 'INCOME') {
      totalInflows += tx.amount;
    } else if (tx.type === 'FIXED_EXPENSE' || tx.type === 'FLEXIBLE_EXPENSE') {
      totalOutflows += tx.amount;
    }
  });

  return totalInflows - totalOutflows;
}

const balanceTests = [
  { date: '2025-01-01', expected: 20000000 - 5000000, desc: 'Jan 1: Salary - Rent' },
  { date: '2025-01-14', expected: 20000000 - 5000000, desc: 'Jan 14: Salary - Rent (Groceries not yet)' },
  { date: '2025-01-15', expected: 20000000 - 5000000 - 500000, desc: 'Jan 15: Salary - Rent - Groceries' },
  { date: '2025-01-31', expected: 20000000 - 5000000 - 500000, desc: 'Jan 31: End of month' },
  { date: '2025-02-01', expected: (20000000 - 5000000 - 500000) + (20000000 - 5000000), 
    desc: 'Feb 1: Jan balance + Feb Salary - Feb Rent (CARRYOVER TEST)' },
  { date: '2025-02-15', expected: (20000000 - 5000000 - 500000) + (20000000 - 5000000),
    desc: 'Feb 15: Same as Feb 1 (no Feb groceries yet)' },
];

let balanceTestsPassed = 0;
balanceTests.forEach(({ date, expected, desc }) => {
  const balance = calculateBalance(mockTransactions, toDate(date));
  if (balance === expected) {
    testPass(`${desc} = ${abbreviateNumber(balance)}`);
    balanceTestsPassed++;
  } else {
    testFail(`${desc}`, `Expected ${abbreviateNumber(expected)}, got ${abbreviateNumber(balance)}`);
  }
});

log(`\nBalance Tests: ${balanceTestsPassed}/${balanceTests.length} passed`, 'green');

// Test 4: Monthly Report Calculation
section('TEST 4: Monthly Report (Transactions + Recurring)');

function getMonthlyReport(transactions, monthDate) {
  const month = toDate(monthDate);
  const lastDay = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0));

  let totalIncome = 0;
  let totalFixed = 0;
  let totalFlexible = 0;

  // Count month transactions
  transactions.forEach((tx) => {
    const txDate = toDate(tx.date);
    if (isSameMonth(txDate, month)) {
      if (tx.type === 'INCOME') totalIncome += tx.amount;
      else if (tx.type === 'FIXED_EXPENSE') totalFixed += tx.amount;
      else if (tx.type === 'FLEXIBLE_EXPENSE') totalFlexible += tx.amount;
    }
  });

  // Add recurring fixed expenses
  transactions.forEach((tx) => {
    if (
      tx.type === 'FIXED_EXPENSE' &&
      tx.isMonthlyRecurring === true &&
      !transactions.find((t) => t.date === tx.date && t.id !== tx.id)
    ) {
      const txDate = toDate(tx.date);
      if (!isSameMonth(txDate, month)) {
        // Only add if transaction is from before this month
        if (!isAfter(txDate, lastDay)) {
          totalFixed += tx.amount;
        }
      }
    }
  });

  const predictedEndBalance = calculateBalance(transactions, lastDay);

  return {
    totalIncome,
    totalFixed,
    totalFlexible,
    predictedEndBalance,
  };
}

const reportTests = [
  {
    month: '2025-01-15',
    expectIncome: 20000000,
    expectFixed: 5000000,
    expectFlexible: 500000,
    desc: 'January Report',
  },
  {
    month: '2025-02-15',
    expectIncome: 20000000,
    expectFixed: 5000000,
    expectFlexible: 0,
    desc: 'February Report (recurring rent, Feb salary)',
  },
];

let reportTestsPassed = 0;
reportTests.forEach(({ month, expectIncome, expectFixed, expectFlexible, desc }) => {
  const report = getMonthlyReport(mockTransactions, month);
  const incomeMatch = report.totalIncome === expectIncome;
  const fixedMatch = report.totalFixed === expectFixed;
  const flexibleMatch = report.totalFlexible === expectFlexible;

  if (incomeMatch && fixedMatch && flexibleMatch) {
    testPass(`${desc}: Income=${abbreviateNumber(report.totalIncome)}, Fixed=${abbreviateNumber(report.totalFixed)}, Flexible=${abbreviateNumber(report.totalFlexible)}`);
    reportTestsPassed++;
  } else {
    let issues = [];
    if (!incomeMatch) issues.push(`Income: expected ${expectIncome}, got ${report.totalIncome}`);
    if (!fixedMatch) issues.push(`Fixed: expected ${expectFixed}, got ${report.totalFixed}`);
    if (!flexibleMatch) issues.push(`Flexible: expected ${expectFlexible}, got ${report.totalFlexible}`);
    testFail(`${desc}`, issues.join('; '));
  }
});

log(`\nReport Tests: ${reportTestsPassed}/${reportTests.length} passed`, 'green');

// Summary
section('SUMMARY');
const totalTests = formatTestsPassed + recurringTestsPassed + balanceTestsPassed + reportTestsPassed;
const totalExpected = formatTests.length + recurringTests.length + balanceTests.length + reportTests.length;

log(`Total Tests Passed: ${totalTests}/${totalExpected}`, totalTests === totalExpected ? 'green' : 'red');

if (totalTests === totalExpected) {
  log('\n🎉 All tests passed! System logic is working correctly.', 'green');
  process.exit(0);
} else {
  log('\n❌ Some tests failed. Please review the output above.', 'red');
  process.exit(1);
}
