import { ref } from 'vue'

/**
 * Track a set of expanded item keys for collapsible cards.
 */
export const useExpandable = () => {
  const expandedItems = ref(new Set())

  const isExpanded = (key) => expandedItems.value.has(key)

  const toggleExpand = (key) => {
    if (expandedItems.value.has(key)) {
      expandedItems.value.delete(key)
    } else {
      expandedItems.value.add(key)
    }
  }

  const expand = (key) => {
    expandedItems.value.add(key)
  }

  const collapseAll = () => {
    expandedItems.value.clear()
  }

  return { expandedItems, isExpanded, toggleExpand, expand, collapseAll }
}
