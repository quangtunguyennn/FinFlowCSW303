/**
 * CURRENCY & FORMATTING UTILITIES
 * VND-specific formatting and calculation helpers
 */

/**
 * Format amount as Vietnamese Dong (VND)
 * Example: 1000000 → "1.000.000 ₫"
 *
 * @param amount - Numeric amount in VND
 * @param includeSymbol - Whether to include ₫ symbol (default: true)
 * @returns Formatted string
 */
export const formatVND = (amount: number, includeSymbol = true): string => {
  const formatted = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)

  return formatted
}

/**
 * Format amount as currency without symbol, with thousand separators
 * Example: 1000000 → "1.000.000"
 *
 * @param amount - Numeric amount
 * @returns Formatted string
 */
export const formatAmount = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount))
}

/**
 * Parse currency string to number
 * Handles various formats: "1.000.000", "1000000", etc.
 *
 * @param value - Currency string value
 * @returns Numeric amount
 */
export const parseAmount = (value: string): number => {
  // Remove all non-digit characters except decimal point
  const cleaned = value.replace(/[^\d.,]/g, '')
  // Replace . with empty (thousand separator) and , with . (decimal)
  const normalized = cleaned.replace(/\./g, '').replace(',', '.')
  return parseFloat(normalized) || 0
}

/**
 * Format a number as a percentage change
 * Example: 0.15 → "+15%", -0.15 → "-15%"
 *
 * @param change - Decimal change value
 * @param showSign - Whether to include +/- sign (default: true)
 * @returns Formatted percentage string
 */
export const formatPercentage = (change: number, showSign = true): string => {
  const percentage = Math.round(change * 100)
  const sign = showSign && percentage > 0 ? '+' : ''
  return `${sign}${percentage}%`
}

/**
 * Calculate percentage of a total
 * Example: 250000 of 1000000 → 25
 *
 * @param value - The value
 * @param total - The total
 * @returns Percentage as number
 */
export const calculatePercentage = (value: number, total: number): number => {
  if (total === 0) return 0
  return (value / total) * 100
}

/**
 * Abbreviate large numbers for display with 3 significant figures
 * Example: 7520000 → "7.52M", 500000 → "500K", 5200 → "5.2K"
 *
 * @param num - Number to abbreviate
 * @returns Abbreviated string with 3 significant figures
 */
export const abbreviateNumber = (num: number): string => {
  const absNum = Math.abs(num)

  if (absNum >= 1_000_000) {
    const millions = num / 1_000_000
    // Format to 3 significant figures and remove trailing zeros after decimal point
    const formatted = millions.toPrecision(3).replace(/\.0+$/, '')
    return formatted + 'M'
  }
  if (absNum >= 1_000) {
    const thousands = num / 1_000
    // Format to 3 significant figures and remove trailing zeros after decimal point
    const formatted = thousands.toPrecision(3).replace(/\.0+$/, '')
    return formatted + 'K'
  }
  return Math.round(num).toString()
}

/**
 * Check if an amount is negative
 * Useful for styling (red vs green)
 *
 * @param amount - Amount to check
 * @returns true if negative
 */
export const isNegative = (amount: number): boolean => {
  return amount < 0
}

/**
 * Get color class for amount display
 * Returns Tailwind class based on positive/negative
 *
 * @param amount - Amount to check
 * @param positiveClass - Tailwind class for positive (default: "text-emerald-600")
 * @param negativeClass - Tailwind class for negative (default: "text-rose-600")
 * @param zeroClass - Tailwind class for zero (default: "text-slate-600")
 * @returns Appropriate Tailwind class
 */
export const getAmountColorClass = (
  amount: number,
  positiveClass = 'text-emerald-600',
  negativeClass = 'text-rose-600',
  zeroClass = 'text-slate-600'
): string => {
  if (amount > 0) return positiveClass
  if (amount < 0) return negativeClass
  return zeroClass
}
