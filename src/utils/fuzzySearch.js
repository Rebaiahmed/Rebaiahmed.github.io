/**
 * Score how well `query` matches `text`; 0 means no match.
 * Exact substring matches score highest, then word-prefix matches, then
 * in-order character sequence matches.
 *
 * @param {string} text
 * @param {string} query
 * @returns {number}
 */
export const fuzzySearch = (text, query) => {
  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase()

  // Exact match
  if (lowerText.includes(lowerQuery)) return 100

  // Word boundary match
  const words = lowerText.split(/\s+/)
  const queryWords = lowerQuery.split(/\s+/)
  let score = 0
  queryWords.forEach(qw => {
    if (words.some(w => w.startsWith(qw) || w.includes(qw))) {
      score += 50
    }
  })

  // Character sequence match
  let textIndex = 0
  for (let i = 0; i < lowerQuery.length; i++) {
    const foundIndex = lowerText.indexOf(lowerQuery[i], textIndex)
    if (foundIndex === -1) return 0
    textIndex = foundIndex + 1
    score += 10
  }

  return score
}
