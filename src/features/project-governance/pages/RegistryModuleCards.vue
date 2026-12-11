<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { RouterLink } from 'vue-router'
import { Baby, Building2, BusFront, ChevronRight, ClipboardCheck, Gift, HeartHandshake, HeartPulse, Layers3, Monitor, Navigation, Stethoscope, Users } from 'lucide-vue-next'

defineProps<{
  entries: readonly { id: string; kind: string; title: string; abbreviation?: string; purpose: string }[]
  destination: (id: string) => RouteLocationRaw
}>()

const moduleIcons = new Map([
  ['regional-centers', Building2], ['social-benefits', Users], ['transport-benefits', Gift],
  ['transport-tickets', BusFront], ['btv', Gift], ['iptk', Stethoscope], ['ptpk', ClipboardCheck],
  ['ei', Baby], ['muruvvat', HeartHandshake], ['snav', Navigation], ['palliative-care', HeartPulse],
])
</script>

<template>
  <ul v-if="entries.length" class="navigator-cards">
    <li v-for="record in entries" :key="record.id">
      <RouterLink :to="destination(record.id)" :aria-label="[record.title, record.abbreviation].filter(Boolean).join(' ')" class="navigator-card">
        <span class="navigator-card-icon" aria-hidden="true"><component :is="moduleIcons.get(record.id) ?? (record.kind === 'system' ? Monitor : Layers3)" :size="20" /></span>
        <div class="navigator-card-text">
          <h4>{{ record.title }}<small v-if="record.abbreviation"> {{ record.abbreviation }}</small></h4>
          <p>{{ record.purpose }}</p>
        </div>
        <ChevronRight :size="17" class="navigator-card-arrow" aria-hidden="true" />
      </RouterLink>
    </li>
  </ul>
  <p v-else class="navigator-empty">Yozuv topilmadi.</p>
</template>

<style scoped>
.navigator-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; list-style: none; margin: 0; padding: 0; }
.navigator-card { height: 100%; display: grid; grid-template-columns: 34px minmax(0, 1fr) 17px; align-items: start; gap: 10px; padding: 13px; border: 1px solid var(--border); border-radius: 10px; background: var(--card); color: var(--foreground); text-decoration: none; }
.navigator-card:hover, .navigator-card:focus-visible { border-color: #4fa99d; text-decoration: none; }
.navigator-card-icon { display: grid; place-items: center; height: 34px; border-radius: 8px; background: #e4f3ef; color: #137367; }
.navigator-card-text h4 { margin: 0; font-weight: 650; font-size: 14px; line-height: 1.4; overflow-wrap: anywhere; }
.navigator-card-text small { color: var(--muted-foreground); font-size: 10px; font-weight: 600; white-space: nowrap; margin-inline-start: 3px; }
.navigator-card-text p { margin: 4px 0 0; color: var(--muted-foreground); font-size: 12px; line-height: 1.45; overflow-wrap: anywhere; }
.navigator-card-arrow { color: var(--muted-foreground); align-self: center; }
.navigator-empty { margin: 0; padding: 16px; color: var(--muted-foreground); font-size: 13px; }
@media (max-width: 640px) { .navigator-cards { grid-template-columns: 1fr; } }
</style>
