<template>
  <section id="experience" class="p-6 bg-black text-green-400 font-mono min-h-screen">
    <h2 class="text-2xl font-bold mb-6 border-b border-green-600">💼 Experience</h2>

    <!-- CLI Terminal -->
    <TerminalConsole
      v-model="command"
      label="experience"
      placeholder="Type: ls, open <company>, filter <tech>, clear"
      :output="commandOutput"
      :hints="['ls', 'open <company>', 'filter <tech>', 'clear']"
      @submit="executeCommand"
    />

    <!-- Experience List -->
    <div class="space-y-5">
      <div
        v-for="job in filteredExperience"
        :key="`${job.company}-${job.start}`"
        :data-job-index="getOriginalIndex(job)"
        class="border border-green-800 rounded-lg bg-[#0a0a0a] hover:border-green-700 transition-all overflow-hidden"
        :class="{ 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.2)]': isExpanded(getOriginalIndex(job)) }"
      >
        <!-- Header - Always Visible -->
        <div class="p-5">
          <div class="flex items-start justify-between gap-4">
            <div class="flex-1 min-w-0">
              <!-- Role and Company -->
              <div class="flex items-center gap-2 mb-2 flex-wrap">
                <h3 class="text-lg font-semibold text-green-300">{{ job.role }}</h3>
                <span class="text-green-600">@</span>
                <span class="text-green-400 font-semibold">{{ job.company }}</span>
              </div>
              
              <!-- Meta Information -->
              <div class="flex flex-wrap items-center gap-3 text-sm text-green-500 mb-3">
                <span class="flex items-center gap-1">
                  <span>📅</span>
                  <span>{{ job.start }} → {{ job.end }}</span>
                </span>
                <span class="text-green-600">•</span>
                <span class="flex items-center gap-1">
                  <span>⏱️</span>
                  <span>{{ job.duration }}</span>
                </span>
                <span class="text-green-600">•</span>
                <span class="flex items-center gap-1">
                  <span>📍</span>
                  <span>{{ job.location }}</span>
                </span>
                <span v-if="job.type" class="text-green-600">•</span>
                <span v-if="job.type" class="px-2 py-0.5 border border-green-700 rounded text-xs bg-[#111]">
                  {{ job.type }}
                </span>
              </div>
              
              <!-- Summary - Always Visible -->
              <p class="text-green-200 text-sm mb-3 leading-relaxed">{{ job.summary }}</p>
              
              <!-- Tech Stack Pills -->
              <div class="flex flex-wrap gap-1.5 mb-3">
                <span
                  v-for="tech in job.tech"
                  :key="tech"
                  class="text-xs border px-2 py-0.5 border-green-700 rounded-full cursor-pointer hover:bg-green-800 hover:border-green-500 transition-all"
                  :class="selectedTech === tech ? 'bg-green-700 border-green-500 text-white' : 'bg-[#111] text-green-300'"
                  @click.stop="filterByTech(tech)"
                >
                  {{ tech }}
                </span>
              </div>
            </div>
            
            <!-- Expand/Collapse Button -->
            <button
              class="flex-shrink-0 text-green-500 hover:text-green-300 transition-colors text-sm px-3 py-1 border border-green-700 rounded hover:bg-green-800"
              :class="isExpanded(getOriginalIndex(job)) ? 'bg-green-800' : ''"
              @click.stop="toggleExpand(getOriginalIndex(job))"
            >
              {{ isExpanded(getOriginalIndex(job)) ? '▼ Show less' : '▶ Show more...' }}
            </button>
          </div>
        </div>

        <!-- Expanded Details - Collapsible -->
        <transition name="expand">
          <div v-if="isExpanded(getOriginalIndex(job))" class="border-t border-green-800 bg-[#111]">
            <div class="p-5 pt-4">
              <div class="text-green-400 text-sm mb-3 font-semibold flex items-center gap-2">
                <span>▸</span>
                <span>Detailed Responsibilities & Achievements:</span>
              </div>
              <ul class="space-y-2.5">
                <li
                  v-for="(detail, detailIndex) in job.details"
                  :key="detailIndex"
                  class="text-green-200 text-sm flex items-start gap-2.5 leading-relaxed"
                >
                  <span class="text-green-600 mt-1 flex-shrink-0">▸</span>
                  <span>{{ detail }}</span>
                </li>
              </ul>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredExperience.length === 0" class="text-center py-12 text-green-600">
      <p class="mb-2">No experience found matching your filter.</p>
      <button class="mt-3 px-4 py-2 border border-green-700 rounded hover:bg-green-800 text-green-400 hover:text-green-300 transition-colors" @click="clearFilters">
        Clear filters
      </button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import experience from '../data/experience.json'
import TerminalConsole from './TerminalConsole.vue'
import { useExpandable } from '../composables/useExpandable'
import { parseCommand, unknownCommandOutput } from '../utils/parseCommand'
import { byDateDesc } from '../utils/date'

// State
const command = ref('')
const commandOutput = ref([])
const selectedTech = ref('')

const { isExpanded, toggleExpand, expand, collapseAll } = useExpandable()

// Get original index from experience array
const getOriginalIndex = (job) => {
  return experience.findIndex(e => 
    e.company === job.company && e.role === job.role && e.start === job.start
  )
}

// Filter by tech
const filterByTech = (tech) => {
  if (selectedTech.value === tech) {
    selectedTech.value = ''
  } else {
    selectedTech.value = tech
  }
  command.value = ''
  commandOutput.value = []
}

// Clear filters
const clearFilters = () => {
  selectedTech.value = ''
  command.value = ''
  commandOutput.value = []
  collapseAll()
}

// Execute command
const executeCommand = () => {
  if (!command.value.trim()) return
  
  const parsed = parseCommand(command.value)
  commandOutput.value = []
  
  switch (parsed.command) {
    case 'ls':
    case 'list':
      commandOutput.value = [`Found ${experience.length} experience entries:`]
      experience.forEach((job, index) => {
        commandOutput.value.push(`${index + 1}. ${job.role} @ ${job.company}`)
      })
      selectedTech.value = ''
      break
      
    case 'open': {
      if (parsed.args.length === 0) {
        commandOutput.value = ['Error: open requires a company name. Usage: open <company>']
        break
      }
      const companyQuery = parsed.args.join(' ').toLowerCase()
      const foundJob = experience.findIndex(job => 
        job.company.toLowerCase().includes(companyQuery)
      )
      if (foundJob !== -1) {
        expand(foundJob)
        commandOutput.value = [`Opened: ${experience[foundJob].role} @ ${experience[foundJob].company}`]
        // Scroll to element
        setTimeout(() => {
          const element = document.querySelector(`[data-job-index="${foundJob}"]`)
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
            // Highlight briefly
            element.classList.add('border-green-500', 'shadow-[0_0_20px_rgba(34,197,94,0.3)]')
            setTimeout(() => {
              element.classList.remove('border-green-500', 'shadow-[0_0_20px_rgba(34,197,94,0.3)]')
            }, 2000)
          }
        }, 100)
      } else {
        commandOutput.value = [`No experience found for: ${parsed.args.join(' ')}`]
      }
      break
    }

    case 'filter': {
      if (parsed.args.length === 0) {
        commandOutput.value = ['Error: filter requires a tech name. Usage: filter <tech>']
        break
      }
      const techQuery = parsed.args.join(' ').toLowerCase()
      const allTechs = experience.flatMap(job => job.tech)
      const matchingTech = allTechs.find(tech => 
        tech.toLowerCase().includes(techQuery)
      )
      if (matchingTech) {
        selectedTech.value = matchingTech
        commandOutput.value = [`Filtered by: ${matchingTech}`]
      } else {
        commandOutput.value = [`No tech found matching: ${parsed.args.join(' ')}`]
      }
      break
    }

    
    case 'clear':
      clearFilters()
      commandOutput.value = ['Cleared all filters and expanded items']
      break
      
    case 'help':
      commandOutput.value = [
        'Available commands:',
        '  ls                    - List all experience entries',
        '  open <company>        - Expand experience for company',
        '  filter <tech>         - Filter by technology',
        '  clear                 - Clear all filters',
        '  help                  - Show this help message'
      ]
      break
      
    default:
      if (parsed.command) {
        commandOutput.value = unknownCommandOutput(parsed.command)
      }
  }
  
  if (parsed.command !== 'clear') {
    setTimeout(() => {
      command.value = ''
    }, 100)
  }
}

// Filtered experience, newest first
const filteredExperience = computed(() => {
  let filtered = [...experience]

  if (selectedTech.value) {
    filtered = filtered.filter(job =>
      job.tech.some(tech => tech === selectedTech.value)
    )
  }

  return filtered.sort(byDateDesc(job => job.start))
})
</script>

<style scoped>
.expand-enter-active {
  transition: all 0.3s ease-out;
  overflow: hidden;
}

.expand-leave-active {
  transition: all 0.3s ease-in;
  overflow: hidden;
}

.expand-enter-from {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.expand-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.expand-enter-to,
.expand-leave-from {
  max-height: 1000px;
  opacity: 1;
}
</style>
