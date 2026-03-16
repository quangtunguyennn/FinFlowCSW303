/**
 * Simple Feature Test - No ANSI Colors
 */

// Test abbreviateNumber function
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

console.log('=== FORMAT TEST ===');
console.log('Input: 500000');
const v1 = 500000 / 1000;
console.log('Step 1 - divide by 1000:', v1);  // Should be 500
const v2 = v1.toPrecision(3);
console.log('Step 2 - toPrecision(3):', v2);  // Should be "500"
console.log('Type of v2:', typeof v2);
console.log('Length of v2:', v2.length);
const v3 = v2.replace(/\.0+$/, '');
console.log('Step 3 - replace VERIFY:');
console.log('  Pattern: /\\.0+$/');
console.log('  Input: "' + v2 + '"');
console.log('  Output: "' + v3 + '"');
console.log('  Actual result: "' + v3 + '"');
const result = abbreviateNumber(500000);
console.log('Result:', result);
console.log('Expected: 500K');
console.log('Match:', result === '500K' ? 'PASS' : 'FAIL');

console.log('\n=== CARRYOVER TEST ===');
// Mock recurring rent logic
function transactionAppliesToDate(tx, targetDate) {
  // Simplified - just for recurring rent test
  if (tx.recurring && tx.type === 'expense') {
    const txDate = new Date(tx.date);
    if (targetDate.getTime() < txDate.getTime()) return false;
    
    const txDay = txDate.getDate();
    const targetDay = targetDate.getDate();
    return targetDay >= txDay;
  }
  return !targetDate < new Date(tx.date);
}

const rent = { date: '2025-01-01', recurring: true, type: 'expense', amount: 5000000 };
const salary = { date: '2025-02-01', recurring: false, type: 'income', amount: 20000000 };

console.log('Rent applies on Feb 1?', transactionAppliesToDate(rent, new Date('2025-02-01')));

console.log('\n=== BALANCE CALCULATION ===');
const balances = [
  '2025-01-01',
  '2025-01-15',
  '2025-01-31',
  '2025-02-01',
];

balances.forEach(date => {
  const d = new Date(date + 'T00:00:00Z');
  const transactions = [
    { type: 'income', date: '2025-01-01', amount: 20000000, recurring: false },
    { type: 'income', date: '2025-02-01', amount: 20000000, recurring: false },
    { type: 'expense', date: '2025-01-01', amount: 5000000, recurring: true },
    { type: 'expense', date: '2025-01-15', amount: 500000, recurring: false },
  ];
  
  let balance = 0;
  transactions.forEach(tx => {
    const txDate = new Date(tx.date + 'T00:00:00Z');
    let applies = false;
    
    if (tx.recurring && tx.type === 'expense') {
      // Recurring expense
      if (d.getTime() >= txDate.getTime()) {
        const txDay = txDate.getDate();
        const targetDay = d.getDate();
        applies = targetDay >= txDay;
      }
    } else {
      // Non-recurring
      applies = d.getTime() >= txDate.getTime();
    }
    
    if (applies) {
      balance += tx.type === 'income' ? tx.amount : -tx.amount;
    }
  });
  
  console.log(`${date}: ${balance / 1000000}M VND`);
});
