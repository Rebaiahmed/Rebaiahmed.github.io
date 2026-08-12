<template>
  <div class="bg-[#0a0a0a] border border-green-800 rounded-lg p-4 mb-6 shadow-[0_0_20px_rgba(34,197,94,0.1)]">
    <div class="mb-2 text-green-500 text-sm">➜ {{ label }} <span class="text-green-600">~</span> $</div>
    <div class="relative">
      <input
        ref="commandInput"
        :value="modelValue"
        :placeholder="placeholder"
        class="w-full bg-black text-green-200 border-b border-green-700 outline-none pb-1"
        @input="$emit('update:modelValue', $event.target.value)"
        @keyup.enter="$emit('submit')"
        @keyup.arrow-up.prevent="$emit('history', -1)"
        @keyup.arrow-down.prevent="$emit('history', 1)"
        @keydown.tab.prevent="$emit('complete')"
      >
      <!-- Autocomplete suggestions or any other input overlay -->
      <slot name="overlay" />
    </div>

    <div v-if="output.length > 0" class="mt-4 text-green-300 text-sm space-y-1">
      <div v-for="(line, index) in output" :key="index" class="animate-fade-in">
        {{ line }}
      </div>
    </div>

    <div v-if="hints.length > 0 && output.length === 0 && !modelValue" class="mt-2 text-green-700 text-xs italic">
      Commands:
      <template v-for="(hint, index) in hints" :key="hint">
        <span v-if="index > 0"> | </span>
        <span class="text-green-500">{{ hint }}</span>
      </template>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: ''
  },
  output: {
    type: Array,
    default: () => []
  },
  hints: {
    type: Array,
    default: () => []
  }
})

defineEmits(['update:modelValue', 'submit', 'history', 'complete'])
</script>
