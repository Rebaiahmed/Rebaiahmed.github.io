<template>
  <section id="blogs" class="p-6 text-green-400 bg-black font-mono min-h-screen">
    <h2 class="text-2xl font-bold border-b border-green-600 mb-6">📚 Blog Posts</h2>

    <!-- CLI Search Terminal -->
    <TerminalConsole
      v-model="command"
      label="blogs"
      placeholder="Type: ls, search <keyword>, grep <text>, clear"
      :output="commandOutput"
      :hints="['ls', 'search <keyword>', 'grep <text>', 'clear']"
      @submit="executeCommand"
      @history="navigateHistory"
      @complete="completeCommand"
    >
      <template #overlay>
        <div
          v-if="showSuggestions && suggestions.length > 0"
          class="absolute top-full left-0 right-0 mt-1 bg-[#0a0a0a] border border-green-800 rounded max-h-40 overflow-y-auto z-10"
        >
          <div
            v-for="(suggestion, index) in suggestions"
            :key="index"
            :class="['px-3 py-1 cursor-pointer hover:bg-green-900', selectedSuggestionIndex === index ? 'bg-green-900' : '']"
            @click="selectSuggestion(suggestion)"
            @mouseenter="selectedSuggestionIndex = index"
          >
            <span class="text-green-400">{{ suggestion }}</span>
          </div>
        </div>
      </template>
    </TerminalConsole>

    <!-- Tag Filter Pills -->
    <TagFilterPills
      :tags="allTags"
      :selected-tags="selectedTags"
      @toggle="toggleTag"
      @clear="clearFilters"
    />

    <!-- Blog Posts List -->
    <div v-if="filteredBlogs.length > 0" class="space-y-4">
      <div class="text-sm text-green-500 mb-2">
        Found {{ filteredBlogs.length }} post{{ filteredBlogs.length !== 1 ? 's' : '' }}
      </div>
      <ul class="space-y-4">
        <li
          v-for="post in filteredBlogs"
          :key="post.title"
          class="border border-green-800 p-4 rounded bg-[#101010] hover:border-green-600 transition-all animate-fade-in"
        >
          <h3 class="text-green-200 text-lg font-semibold mb-2">{{ post.title }}</h3>
          <p class="text-sm italic mb-2 text-green-500">🕒 {{ post.published }}</p>
          <div class="mb-3 flex flex-wrap gap-1.5">
            <span
              v-for="tag in post.tags"
              :key="tag"
              class="text-xs border px-2 py-0.5 border-green-700 rounded-full cursor-pointer hover:bg-green-800 transition-colors"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </span>
          </div>
          <a
            :href="post.url"
            target="_blank"
            rel="noopener noreferrer"
            class="text-blue-400 hover:text-blue-300 underline inline-flex items-center gap-1"
          >
            Read more →
          </a>
        </li>
      </ul>
    </div>

    <div v-else class="text-center py-8 text-green-600">
      <p>No blog posts found matching your criteria.</p>
      <p class="text-sm mt-2">Try: <span class="text-green-400">blogs ls</span> or <span class="text-green-400">blogs search &lt;keyword&gt;</span></p>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import blogs from '../data/blogs.json'
import TagFilterPills from './TagFilterPills.vue'
import TerminalConsole from './TerminalConsole.vue'
import { useTagFilter } from '../composables/useTagFilter'
import { parseCommand, unknownCommandOutput } from '../utils/parseCommand'
import { byDateDesc } from '../utils/date'
import { fuzzySearch } from '../utils/fuzzySearch'

// State
const command = ref('')
const commandOutput = ref([])
const commandHistory = ref([])
const historyIndex = ref(-1)
const showSuggestions = ref(false)
const suggestions = ref([])
const selectedSuggestionIndex = ref(0)

const { selectedTags, allTags, toggleTag, clearTags, filterByTags } = useTagFilter(blogs)

// Execute command
const executeCommand = () => {
  if (!command.value.trim()) return

  // Add to history
  commandHistory.value.unshift(command.value)
  if (commandHistory.value.length > 50) commandHistory.value.pop()
  historyIndex.value = -1

  const parsed = parseCommand(command.value)
  commandOutput.value = []
  showSuggestions.value = false

  switch (parsed.command) {
    case 'ls':
    case 'list':
      commandOutput.value = [`Found ${blogs.length} blog posts:`]
      blogs.forEach((post, index) => {
        commandOutput.value.push(`${index + 1}. ${post.title}`)
      })
      clearTags()
      break

    case 'search': {
      if (parsed.args.length === 0) {
        commandOutput.value = ['Error: search requires a keyword. Usage: search <keyword>']
        break
      }
      const searchQuery = parsed.args.join(' ')
      const tagFilter = parsed.flags.tags ? (Array.isArray(parsed.flags.tags) ? parsed.flags.tags : [parsed.flags.tags]) : []

      // Filter by search query and tags
      const searchResults = blogs.filter(post => {
        const matchesQuery = fuzzySearch(post.title + ' ' + post.tags.join(' '), searchQuery) > 0
        const matchesTags = tagFilter.length === 0 || tagFilter.some(tag =>
          post.tags.some(pt => pt.toLowerCase().includes(tag.toLowerCase()))
        )
        return matchesQuery && matchesTags
      })

      commandOutput.value = [`Found ${searchResults.length} result(s) for "${searchQuery}":`]
      searchResults.forEach((post, index) => {
        commandOutput.value.push(`${index + 1}. ${post.title}`)
      })

      // Update selected tags if --tags was used
      if (tagFilter.length > 0) {
        selectedTags.value = tagFilter
      }
      break
    }

    case 'grep': {
      if (parsed.args.length === 0) {
        commandOutput.value = ['Error: grep requires text to search. Usage: grep <text>']
        break
      }
      const grepQuery = parsed.args.join(' ')
      const grepResults = blogs.filter(post => {
        const searchText = (post.title + ' ' + post.tags.join(' ') + ' ' + (post.description || '')).toLowerCase()
        return searchText.includes(grepQuery.toLowerCase())
      })

      commandOutput.value = [`Found ${grepResults.length} post(s) containing "${grepQuery}":`]
      grepResults.forEach((post, index) => {
        commandOutput.value.push(`${index + 1}. ${post.title}`)
      })
      break
    }

    case 'clear':
      command.value = ''
      commandOutput.value = []
      clearTags()
      break

    case 'help':
      commandOutput.value = [
        'Available commands:',
        '  ls                    - List all blog posts',
        '  search <keyword>      - Search posts by keyword',
        '  search <keyword> --tags <tag1> <tag2>  - Search with tag filter',
        '  grep <text>           - Search for text in posts',
        '  clear                 - Clear search and filters',
        '  help                  - Show this help message'
      ]
      break

    default:
      if (parsed.command) {
        commandOutput.value = unknownCommandOutput(parsed.command)
      }
  }

  // Clear command after execution (except for clear command)
  if (parsed.command !== 'clear') {
    setTimeout(() => {
      command.value = ''
    }, 100)
  }
}

// Handle input for autocomplete
const handleInput = () => {
  const trimmed = command.value.trim()
  if (!trimmed) {
    showSuggestions.value = false
    return
  }

  const parsed = parseCommand(trimmed)
  suggestions.value = []

  // Suggest commands
  const availableCommands = ['ls', 'search', 'grep', 'clear', 'help']
  if (!parsed.command || parsed.command.length < 2) {
    suggestions.value = availableCommands.filter(cmd => cmd.startsWith(parsed.command))
  } else if (parsed.command === 'search' && parsed.args.length > 0) {
    // Suggest tags
    const query = parsed.args[parsed.args.length - 1].toLowerCase()
    suggestions.value = allTags.value.filter(tag =>
      tag.toLowerCase().includes(query) && !parsed.args.slice(0, -1).includes(tag)
    ).slice(0, 5)
  } else if (parsed.command === 'search' && parsed.args.length === 0) {
    // Suggest popular tags
    suggestions.value = allTags.value.slice(0, 5)
  }

  showSuggestions.value = suggestions.value.length > 0
  selectedSuggestionIndex.value = 0
}

// Apply a suggestion to the current command line
const applySuggestion = (suggestion) => {
  const parsed = parseCommand(command.value)
  if (parsed.command === 'search' && parsed.args.length > 0) {
    const args = [...parsed.args]
    args[args.length - 1] = suggestion
    command.value = `search ${args.join(' ')}`
  } else if (!parsed.command) {
    command.value = suggestion + ' '
  }
  showSuggestions.value = false
}

// Complete command with the highlighted suggestion (tab key)
const completeCommand = () => {
  if (suggestions.value.length > 0 && selectedSuggestionIndex.value >= 0) {
    applySuggestion(suggestions.value[selectedSuggestionIndex.value])
  }
}

// Select suggestion (click)
const selectSuggestion = (suggestion) => {
  const parsed = parseCommand(command.value)
  if (parsed.command === 'search' && parsed.args.length > 0) {
    applySuggestion(suggestion)
  } else {
    command.value = suggestion + ' '
    showSuggestions.value = false
  }
}

// Navigate command history
const navigateHistory = (direction) => {
  if (commandHistory.value.length === 0) return

  historyIndex.value += direction
  if (historyIndex.value < 0) historyIndex.value = -1
  if (historyIndex.value >= commandHistory.value.length) {
    historyIndex.value = commandHistory.value.length - 1
  }

  if (historyIndex.value === -1) {
    command.value = ''
  } else {
    command.value = commandHistory.value[historyIndex.value]
  }
}

// Clear all tags and terminal state
const clearFilters = () => {
  clearTags()
  command.value = ''
  commandOutput.value = []
}

// Filtered blogs based on selected tags, newest first
const filteredBlogs = computed(() =>
  filterByTags([...blogs]).sort(byDateDesc(post => post.published))
)

// Watch for command changes to update suggestions
watch(command, () => {
  handleInput()
})
</script>
