const MONTH_MAP = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11
}

/**
 * Parse the human readable dates used in the JSON data files.
 * Supports `"May 2025"`, `"May 1, 2025"` and the literal `"Present"`.
 * Unparseable values fall back to the epoch so they sort last.
 *
 * @param {string} dateStr
 * @returns {Date}
 */
export const parseDate = (dateStr) => {
  if (!dateStr) return new Date(0)
  if (dateStr === 'Present') return new Date()

  const withDay = dateStr.match(/(\w+)\s+(\d+),?\s+(\d{4})/)
  if (withDay && withDay[1] in MONTH_MAP) {
    return new Date(parseInt(withDay[3]), MONTH_MAP[withDay[1]], parseInt(withDay[2]))
  }

  const monthYear = dateStr.match(/(\w+)\s+(\d{4})/)
  if (monthYear && monthYear[1] in MONTH_MAP) {
    return new Date(parseInt(monthYear[2]), MONTH_MAP[monthYear[1]], 1)
  }

  return new Date(0)
}

/**
 * Comparator sorting items by a date field, newest first.
 *
 * @param {(item: unknown) => string} getDate
 * @returns {(a: unknown, b: unknown) => number}
 */
export const byDateDesc = (getDate) => (a, b) => parseDate(getDate(b)) - parseDate(getDate(a))
