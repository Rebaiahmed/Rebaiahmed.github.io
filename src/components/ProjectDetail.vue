<template>
  <section class="p-6 bg-black text-green-400 font-mono min-h-screen">
    <div class="max-w-5xl mx-auto">
      <RouterLink to="/projects" class="text-sm text-green-500 hover:text-green-300 underline">← All projects</RouterLink>

      <p v-if="!study" class="mt-6">Project not found.</p>

      <template v-else>
        <h2 class="text-2xl font-bold mt-4 text-green-200">{{ study.title }}</h2>
        <p class="mt-2 text-green-300 leading-relaxed">{{ study.tagline }}</p>

        <div class="flex flex-wrap gap-2 mt-4">
          <a
            v-for="link in project.links"
            :key="link.url"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sm px-3 py-1.5 border border-green-600 rounded hover:bg-green-800 text-green-200"
          >{{ link.icon }} {{ link.label }}</a>
        </div>

        <dl v-if="study.stats" class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div v-for="[value, label] in study.stats" :key="label" class="border border-green-800 rounded p-3 bg-[#0a0a0a] flex flex-col-reverse justify-end">
            <dt class="text-xs text-green-500">{{ label }}</dt>
            <dd class="text-xl font-bold text-green-200">{{ value }}</dd>
          </div>
        </dl>

        <template v-if="study.demo === 'rent-map'">
          <h3>Try the map</h3>
          <RentMap />
        </template>

        <h3>Problem</h3>
        <p class="text">{{ study.problem }}</p>

        <h3>My role</h3>
        <p class="text">{{ study.role }}</p>

        <template v-if="study.media">
          <h3>In action</h3>
          <div class="grid md:grid-cols-2 gap-4">
            <figure v-for="item in study.media" :key="item.src">
              <video :src="item.src" :poster="item.poster" controls muted playsinline preload="none" class="w-full border border-green-800 rounded" />
              <figcaption class="text-xs text-green-500 mt-1">{{ item.caption }}</figcaption>
            </figure>
          </div>
        </template>

        <h3>What it does</h3>
        <ul class="space-y-2">
          <li v-for="[name, text] in study.features" :key="name" class="text">
            <strong class="text-green-200">{{ name }}:</strong> {{ text }}
          </li>
        </ul>

        <template v-if="study.gallery">
          <h3>{{ study.gallery.title }}</h3>
          <p class="text mb-3">{{ study.gallery.intro }}</p>
          <div class="grid gap-4" :class="study.gallery.phone ? 'sm:grid-cols-3' : 'md:grid-cols-2'">
            <figure v-for="image in study.gallery.images" :key="image.src">
              <a :href="image.src" target="_blank" rel="noopener noreferrer">
                <img :src="image.src" :alt="image.alt" :width="image.width" :height="image.height" loading="lazy" class="w-full h-auto border border-green-800 rounded" />
              </a>
              <figcaption class="text-xs text-green-500 mt-1">{{ image.caption }}</figcaption>
            </figure>
          </div>
          <ul class="space-y-2 mt-4">
            <li v-for="[item, text] in study.gallery.items" :key="item" class="text">
              <strong class="text-green-200">{{ item }}:</strong> {{ text }}
            </li>
          </ul>
        </template>

        <template v-for="[name, audience, items] in study.groups" :key="name">
          <h3>{{ name }}</h3>
          <p class="text-xs text-green-500 mb-3">{{ audience }}</p>
          <dl class="grid md:grid-cols-2 gap-3">
            <div v-for="[item, text] in items" :key="item" class="border border-green-800 rounded p-3 bg-[#0a0a0a]">
              <dt class="text-sm font-bold text-green-200">{{ item }}</dt>
              <dd class="text mt-1">{{ text }}</dd>
            </div>
          </dl>
        </template>

        <template v-if="study.architecture">
          <h3>Architecture</h3>
          <div v-for="([layer, parts], i) in study.architecture" :key="layer">
            <p v-if="i" class="text-center text-green-600 leading-6" aria-hidden="true">↕</p>
            <div class="border border-green-900 rounded p-3">
              <h4 class="text-xs text-green-500 mb-2">{{ layer }}</h4>
              <ul class="flex flex-wrap gap-2">
                <li v-for="[part, job] in parts" :key="part" class="flex-1 basis-40 border border-green-700 rounded px-3 py-2 bg-[#0a0a0a]">
                  <span class="block text-sm text-green-200">{{ part }}</span>
                  <span class="block text-xs text-green-500">{{ job }}</span>
                </li>
              </ul>
            </div>
          </div>
        </template>

        <h3>How it works</h3>
        <div v-for="[name, steps] in study.workflows" :key="name" class="mb-5">
          <h4 class="text-sm text-green-500 mb-2">$ {{ name }}</h4>
          <ol class="flex flex-wrap items-center gap-2">
            <li v-for="(step, i) in steps" :key="step" class="flex items-center gap-2 text-xs">
              <span class="border border-green-700 rounded px-2 py-1 bg-[#0a0a0a] text-green-200">{{ step }}</span>
              <span v-if="i < steps.length - 1" aria-hidden="true">→</span>
            </li>
          </ol>
        </div>

        <h3>Tech stack</h3>
        <dl>
          <div v-for="[area, items] in study.stack" :key="area" class="md:flex border-b border-green-900 py-2 text-sm">
            <dt class="md:w-40 shrink-0 text-green-500">{{ area }}</dt>
            <dd class="text-green-300">{{ items }}</dd>
          </div>
        </dl>

        <h3>Challenges and solutions</h3>
        <div class="grid md:grid-cols-2 gap-3">
          <div v-for="[problem, solution] in study.challenges" :key="problem" class="border border-green-800 rounded p-3 bg-[#0a0a0a] text-sm">
            <p class="text-yellow-300">{{ problem }}</p>
            <p class="text-green-300 mt-2">{{ solution }}</p>
          </div>
        </div>

        <template v-if="study.reviews">
          <h3>Customer reviews</h3>
          <p class="text mb-3">
            {{ study.reviews.summary }}
            <a :href="study.reviews.url" target="_blank" rel="noopener noreferrer" class="underline hover:text-green-200">See all reviews</a>
          </p>
          <div class="grid md:grid-cols-2 gap-3">
            <figure v-for="review in study.reviews.items" :key="review.author" class="border border-green-800 rounded p-3 bg-[#0a0a0a]">
              <p role="img" :aria-label="`${review.stars} out of 5 stars`" class="text-yellow-300">{{ '★'.repeat(review.stars) }}{{ '☆'.repeat(5 - review.stars) }}</p>
              <blockquote class="text mt-1">“{{ review.text }}”</blockquote>
              <figcaption class="text-xs text-green-500 mt-2">{{ review.author }}</figcaption>
            </figure>
          </div>
        </template>

        <p v-for="link in study.related" :key="link.to" class="text mt-6">
          <RouterLink :to="link.to" class="underline hover:text-green-200">{{ link.label }} →</RouterLink>
        </p>

        <template v-if="study.lessons">
          <h3>What I learned</h3>
          <ul class="list-disc pl-5 space-y-2">
            <li v-for="lesson in study.lessons" :key="lesson" class="text">{{ lesson }}</li>
          </ul>
        </template>

        <p class="text-xs text-green-600 mt-8">{{ study.note }}</p>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import RentMap from './RentMap.vue'
import projects from '../data/projects.json'
import caseStudies from '../data/caseStudies.json'

const route = useRoute()
const study = computed(() => caseStudies[route.params.slug])
const project = computed(() => projects.find(p => p.slug === route.params.slug) || {})
</script>

<style scoped>
h3 {
  margin: 2rem 0 0.75rem;
  padding-bottom: 0.25rem;
  border-bottom: 1px solid #166534;
  font-size: 1.125rem;
  font-weight: 600;
  color: #bbf7d0;
}

.text {
  font-size: 0.875rem;
  line-height: 1.6;
  color: #86efac;
}
</style>
