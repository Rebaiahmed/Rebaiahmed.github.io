<template>
  <section id="about" class="p-6 bg-black text-green-400 font-mono min-h-screen">
    <h2 class="text-2xl font-bold border-b border-green-600 mb-4">👨‍💻 About Me</h2>
    <p class="mb-4 leading-relaxed">
      I'm <strong>Ahmed Rebai</strong>, a Senior Fullstack Developer based in <strong>Berlin, Germany</strong>.
      I specialize in Angular, Vue.js, and Node.js with extensive experience in Nx monorepos, scalable CI/CD pipelines, and cloud deployments.
      <br><br>
      I’m passionate about building performant frontend architectures, mentoring engineers, and writing about modern web practices.
    </p>
    <div class="space-y-2 text-green-300">
      <p>📍 Location: Berlin, Germany</p>
      <p v-for="link in links" :key="link.id">
        {{ link.icon }} {{ link.label }}:
        <a
          :href="link.href"
          :target="link.external ? '_blank' : undefined"
          :rel="link.external ? 'noopener noreferrer' : undefined"
          class="underline"
        >{{ link.display }}</a>
      </p>
    </div>
  </section>
</template>

<script setup>
import { SOCIAL_LINKS } from '../data/socialLinks'

const links = SOCIAL_LINKS
</script>
