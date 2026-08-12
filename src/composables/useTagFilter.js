import { computed, ref } from 'vue'
import { collectTags, filterItemsByTags } from '../utils/tags'

/**
 * Multi-select tag filtering over a list of items exposing a tag array.
 *
 * @param {Array<Record<string, unknown>>} items
 * @param {{ tagKey?: string }} [options]
 */
export const useTagFilter = (items, { tagKey = 'tags' } = {}) => {
  const selectedTags = ref([])

  const allTags = computed(() => collectTags(items, tagKey))

  const toggleTag = (tag) => {
    const index = selectedTags.value.indexOf(tag)
    if (index > -1) {
      selectedTags.value.splice(index, 1)
    } else {
      selectedTags.value.push(tag)
    }
  }

  const clearTags = () => {
    selectedTags.value = []
  }

  const filterByTags = (list) => filterItemsByTags(list, selectedTags.value, tagKey)

  return { selectedTags, allTags, toggleTag, clearTags, filterByTags }
}
