/**
 * Collect the unique, alphabetically sorted tags of a list of items.
 *
 * @param {Array<Record<string, unknown>>} items
 * @param {string} [tagKey]
 * @returns {string[]}
 */
export const collectTags = (items, tagKey = 'tags') => {
  const tags = new Set()
  items.forEach((item) => {
    (item[tagKey] || []).forEach((tag) => tags.add(tag))
  })
  return Array.from(tags).sort()
}

/**
 * Keep the items sharing at least one of the selected tags.
 * An empty selection keeps everything.
 *
 * @param {Array<Record<string, unknown>>} items
 * @param {string[]} selectedTags
 * @param {string} [tagKey]
 */
export const filterItemsByTags = (items, selectedTags, tagKey = 'tags') => {
  if (selectedTags.length === 0) return items
  return items.filter((item) =>
    selectedTags.some((tag) => (item[tagKey] || []).includes(tag))
  )
}
