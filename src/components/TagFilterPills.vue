<template>
  <div class="mb-6">
    <div class="text-sm text-green-500 mb-2">{{ title }}</div>
    <div class="flex flex-wrap gap-2">
      <button
        v-for="tag in tags"
        :key="tag"
        class="px-2.5 py-1 text-xs border border-green-700 rounded-full hover:bg-green-800 hover:border-green-500 transition-all"
        :class="selectedTags.includes(tag) ? 'bg-green-700 border-green-500 text-white' : 'bg-[#0a0a0a] text-green-300'"
        @click="$emit('toggle', tag)"
      >
        {{ tag }}
      </button>
      <button
        v-if="selectedTags.length > 0"
        class="px-2.5 py-1 text-xs border border-red-700 rounded-full hover:bg-red-800 text-red-400"
        @click="$emit('clear')"
      >
        Clear ({{ selectedTags.length }})
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  tags: {
    type: Array,
    required: true
  },
  selectedTags: {
    type: Array,
    required: true
  },
  title: {
    type: String,
    default: 'Filter by tags:'
  }
})

defineEmits(['toggle', 'clear'])
</script>
