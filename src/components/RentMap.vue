<template>
  <div class="border border-green-800 rounded-lg bg-[#0a0a0a] p-4">
    <p class="inline-block text-xs text-yellow-300 border border-yellow-700 rounded px-2 py-1 mb-4">
      Sample data: illustrative figures, not real market prices
    </p>

    <div class="flex flex-wrap gap-2 mb-4" role="group" aria-label="Colour the map by">
      <button
        v-for="(m, key) in metrics"
        :key="key"
        type="button"
        class="text-xs px-3 py-1.5 border rounded transition-all"
        :class="metric === key ? 'bg-green-700 border-green-500 text-white' : 'border-green-700 text-green-300 hover:bg-green-800'"
        :aria-pressed="metric === key"
        @click="metric = key"
      >
        {{ m.label }}
      </button>
    </div>

    <div class="grid md:grid-cols-2 gap-6">
      <div>
        <svg viewBox="20 10 420 430" class="w-full max-h-[420px]" aria-label="Schematic map of the seven Aachen city districts">
          <defs>
            <pattern id="thin-data" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
              <rect width="8" height="8" fill="#111" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="#166534" stroke-width="2" />
            </pattern>
          </defs>
          <g
            v-for="d in districts"
            :key="d.name"
            class="district cursor-pointer"
            role="button"
            tabindex="0"
            :aria-label="`${d.name}: ${display(d)}`"
            :aria-pressed="selected.name === d.name"
            @click="selected = d"
            @keydown.enter.prevent="selected = d"
            @keydown.space.prevent="selected = d"
          >
            <path
              :d="d.path"
              :fill="fill(d)"
              :stroke="selected.name === d.name ? '#fde047' : '#000'"
              :stroke-width="selected.name === d.name ? 4 : 2"
            />
            <text :x="d.x" :y="d.y" text-anchor="middle" class="label">{{ d.short || d.name }}</text>
            <text :x="d.x" :y="d.y + 18" text-anchor="middle" class="label value">{{ display(d) }}</text>
          </g>
        </svg>
        <div class="flex flex-wrap items-center gap-2 text-xs text-green-500 mt-2">
          <span>low</span>
          <span class="h-2 w-24 rounded" :style="{ background: `linear-gradient(90deg, ${color(0)}, ${color(1)})` }" />
          <span>high</span>
          <span class="ml-2">hatched = not enough listings</span>
        </div>
      </div>

      <div class="space-y-4 text-sm">
        <div>
          <h4 class="text-green-200 text-lg font-semibold">{{ selected.name }}</h4>
          <p v-if="!selected.rent" class="text-green-300 mt-2">
            Not enough listings for a reliable number, so the dashboard does not show one.
          </p>
          <dl v-else class="mt-2 space-y-1 text-green-300">
            <div v-for="(m, key) in metrics" :key="key" class="flex justify-between border-b border-green-900 py-1">
              <dt>{{ m.label }}</dt>
              <dd class="text-green-200">{{ m.format(selected[key]) }}</dd>
            </div>
          </dl>
        </div>

        <div v-if="selected.rent" class="border border-green-800 rounded p-3">
          <label for="flat-size" class="block text-green-300 mb-2">Flat size: <strong class="text-green-200">{{ size }} m²</strong></label>
          <input id="flat-size" v-model.number="size" type="range" min="15" max="120" step="5" class="w-full accent-green-500">
          <p class="mt-2 text-green-300">
            Sample monthly rent: <strong class="text-yellow-300 text-lg">€{{ Math.round(size * selected.rent) }}</strong>
          </p>
          <p class="text-xs text-green-600 mt-1">
            Simplified here to size × rent per m². The real tool uses comparable listings and a regression model.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Schematic district shapes from the FlatRadar dashboard. Figures are the
// illustrative ones from the public sample dashboard, not real market data.
const districts = [
  { name: 'Aachen-Mitte', short: 'Mitte', path: 'M178,122 L330,130 L322,286 L184,268 Z', x: 254, y: 200, rent: 17.8, days: 7, listings: 64 },
  { name: 'Laurensberg', path: 'M34,120 L172,116 L182,262 L36,272 Z', x: 105, y: 190, rent: 16.2, days: 13, listings: 26 },
  { name: 'Haaren', path: 'M170,22 L322,20 L332,128 L178,120 Z', x: 250, y: 70, rent: 14.8, days: 15, listings: 19 },
  { name: 'Richterich', path: 'M40,28 L165,24 L172,116 L44,120 Z', x: 105, y: 68, rent: 14.1, days: 19, listings: 14 },
  { name: 'Brand', path: 'M266,290 L416,268 L426,414 L276,420 Z', x: 348, y: 342, rent: 13.9, days: 21, listings: 22 },
  { name: 'Eilendorf', path: 'M332,120 L418,132 L414,262 L326,272 Z', x: 372, y: 192, rent: 13.4, days: 24, listings: 17 },
  { name: 'Kornelimünster/Walheim', short: 'Kornelimünster', path: 'M92,276 L262,286 L266,420 L84,430 Z', x: 175, y: 350, rent: null, days: null, listings: null }
]

const metrics = {
  rent: { label: 'Rent per m²', format: v => `€${v.toFixed(2)}` },
  days: { label: 'Days on market', format: v => `${v} days` },
  listings: { label: 'Listings (30 days)', format: v => String(v) }
}

const metric = ref('rent')
const selected = ref(districts[0])
const size = ref(50)

const color = t => `hsl(142, 65%, ${12 + t * 26}%)`

const fill = d => {
  if (d[metric.value] === null) return 'url(#thin-data)'
  const values = districts.map(x => x[metric.value]).filter(v => v !== null)
  const min = Math.min(...values)
  return color((d[metric.value] - min) / (Math.max(...values) - min))
}

const display = d => (d[metric.value] === null ? 'too few' : metrics[metric.value].format(d[metric.value]))
</script>

<style scoped>
.label {
  fill: #f0fdf4;
  font-size: 14px;
  font-weight: 600;
  paint-order: stroke;
  stroke: #000;
  stroke-width: 3px;
}

.value {
  font-size: 13px;
  fill: #fde047;
}

.district:focus {
  outline: none;
}

.district:focus-visible path {
  stroke: #fff;
  stroke-width: 5;
}
</style>
