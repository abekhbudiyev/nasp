<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { RouterLink } from 'vue-router'
import { ArrowUpRight } from 'lucide-vue-next'

defineProps<{
  entries: { id: string; title: string; description?: string; links?: { title: string; url: string }[] }[]
  destination: (id: string) => RouteLocationRaw
  empty: string
}>()
</script>

<template>
  <ul v-if="entries.length" class="navigator-directory">
    <li v-for="entry in entries" :key="entry.id">
      <RouterLink :to="destination(entry.id)">{{ entry.title }} <ArrowUpRight :size="13" /></RouterLink>
      <p v-if="entry.description">{{ entry.description }}</p>
      <ul v-if="entry.links?.length">
        <li v-for="(link, index) in entry.links" :key="index">
          <a :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.title }} <ArrowUpRight :size="13" /></a>
        </li>
      </ul>
    </li>
  </ul>
  <p v-else class="navigator-empty">{{ empty }}</p>
</template>

<style scoped>
.navigator-directory { padding: 0 14px; border: 1px solid var(--border); border-radius: 10px; margin: 0; background: var(--card); }
.navigator-directory > li { padding: 11px 0; }
.navigator-directory > li + li { border-top: 1px solid var(--border); }
.navigator-directory a { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: 13px; }
.navigator-directory a:hover { text-decoration: underline; }
.navigator-directory p { margin-top: 4px; font-size: 12px; color: var(--muted-foreground); white-space: pre-line; }
.navigator-directory ul { margin-top: 6px; padding-inline-start: 17px; list-style: disc; }
.navigator-empty { margin: 0; padding: 16px; color: var(--muted-foreground); font-size: 13px; }
</style>
