<script setup lang="ts">
import { computed } from 'vue'
import { BookOpen, ChartNoAxesCombined, ClipboardList, Layers3, Network, Search, Workflow } from 'lucide-vue-next'
import type { NavigatorView } from '../registry-navigation'

const props = defineProps<{ view: NavigatorView; internal?: boolean }>()
const query = defineModel<string>('query', { required: true })
const emit = defineEmits<{ changeView: [view: NavigatorView] }>()
const sections = [
  { id: 'catalog', title: 'Modullar', icon: Layers3 },
  { id: 'services', title: 'Funksiyalar', icon: ClipboardList },
  { id: 'integrations', title: 'Integratsiyalar', icon: Workflow },
  { id: 'documents', title: 'Hujjatlar', icon: BookOpen },
  { id: 'statistics', title: 'Statistika', icon: ChartNoAxesCombined },
  { id: 'tree', title: 'Ekotizim xaritasi', icon: Network },
] as const
const shortcuts = computed(() => sections.filter(item => props.internal || (item.id !== 'integrations' && item.id !== 'documents')))
</script>

<template>
  <div class="navigator">
    <header class="navigator-heading">
      <component :is="internal ? 'h2' : 'h1'">YaMIH navigatori</component>
      <div class="navigator-actions"><slot name="actions" /></div>
    </header>

    <label class="navigator-search">
      <Search :size="18" />
      <input v-model="query" type="search" aria-label="Modul, xizmat yoki funksiya qidirish" placeholder="Modul, xizmat yoki funksiya qidirish">
    </label>

    <nav class="navigator-shortcuts" :class="{ 'navigator-shortcuts-public': !internal }" aria-label="Navigator bo‘limlari">
      <button v-for="item in shortcuts" :key="item.id" type="button"
        :aria-pressed="view === item.id || (view === 'list' && item.id === 'catalog')" @click="emit('changeView', item.id)">
        <component :is="item.icon" :size="20" aria-hidden="true" />
        {{ item.title }}
      </button>
    </nav>
  </div>
</template>

<style scoped>
.navigator { padding: 15px; margin-bottom: 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--card); }
.navigator-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.navigator-heading :is(h1, h2) { margin: 0; font-size: 21px; font-weight: 680; letter-spacing: -.02em; }
.navigator-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.navigator-search { display: flex; align-items: center; gap: 9px; padding: 0 12px; height: 43px; border: 1px solid var(--border); border-radius: 8px; color: var(--muted-foreground); }
.navigator-search:focus-within { border-color: #19877b; }
.navigator-search input { border: 0; outline: none; background: transparent; color: var(--foreground); font-size: 13px; width: 100%; min-width: 0; height: 100%; }
.navigator-shortcuts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 10px; }
.navigator-shortcuts-public { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.navigator-shortcuts button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; padding: 8px; min-height: 55px; color: var(--foreground); background: var(--card); border: 1px solid var(--border); border-radius: 8px; font-size: 12px; font-weight: 600; line-height: 1.25; text-align: center; }
.navigator-shortcuts button svg { color: #17867a; flex: none; }
.navigator-shortcuts button:hover, .navigator-shortcuts button[aria-pressed="true"] { background: color-mix(in srgb, #16a99c 8%, var(--card)); border-color: #4fa99d; }
@media (max-width: 600px) { .navigator-shortcuts, .navigator-shortcuts-public { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
