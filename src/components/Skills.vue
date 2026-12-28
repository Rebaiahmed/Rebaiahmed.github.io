<template>
  <section id="skills" class="p-6 bg-black text-green-400 font-mono min-h-screen">
    <h2 class="text-2xl font-bold border-b border-green-600 mb-4">🧠 Skills</h2>
    <div class="grid md:grid-cols-2 gap-4 mb-6">
      <div v-for="group in groups" :key="group.id" class="border border-green-800 rounded-lg bg-[#0a0a0a] p-4">
        <h3 class="text-green-200 font-semibold mb-3">{{ group.title }}</h3>
        <ul class="flex flex-wrap gap-1.5">
          <li v-for="skill in group.skills" :key="skill" class="text-xs border border-green-700 rounded-full px-2 py-0.5 text-green-300 bg-[#111]">
            {{ skill }}
          </li>
        </ul>
      </div>
    </div>
    <TerminalFilter label="skills" :data="skills" />
  </section>
</template>

<script setup>
import TerminalFilter from './TerminalFilter.vue'
import groups from '../data/skills.json'

const skills = groups.flatMap(group => group.skills)
</script>
