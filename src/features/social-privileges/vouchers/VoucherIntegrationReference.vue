<script setup lang="ts">
import { computed, ref } from 'vue'
import { ExternalLink, Search } from 'lucide-vue-next'
import { integrationColumns, integrationSheetUrl, voucherIntegrations } from './integration-reference'

const search = ref('')
const direction = ref('')
const owner = ref('')

const directions = [...new Set(voucherIntegrations.map(item => item.direction))]
const owners = [...new Set(voucherIntegrations.map(item => item.owner))]
  .sort((a, b) => a.localeCompare(b, 'uz'))

function normalize(value: string) {
  return value.toLocaleLowerCase('uz').replace(/[‘’ʻʼ`]/g, "'")
}

const filteredIntegrations = computed(() => {
  const query = normalize(search.value.trim())
  return voucherIntegrations.filter(item =>
    (!direction.value || item.direction === direction.value) &&
    (!owner.value || item.owner === owner.value) &&
    (!query || Object.values(item).some(value => normalize(value).includes(query))),
  )
})

function resetFilters() {
  search.value = ''
  direction.value = ''
  owner.value = ''
}
</script>

<template>
  <section class="integration-reference" aria-labelledby="integration-reference-title">
    <header class="reference-header">
      <div>
        <h3 id="integration-reference-title">Integratsiyalar ma’lumotnomasi</h3>
        <p>Bog‘cha va to‘garak vaucherlari bo‘yicha API ro‘yxati</p>
      </div>
      <a :href="integrationSheetUrl" target="_blank" rel="noopener noreferrer">
        Google Sheets <ExternalLink :size="14" aria-hidden="true" />
      </a>
    </header>

    <div class="reference-toolbar">
      <label class="reference-search">
        Qidiruv
        <span class="search-control">
          <Search :size="16" aria-hidden="true" />
          <input v-model="search" type="search" placeholder="ID, tizim yoki vazifa" />
        </span>
      </label>
      <label>
        API yo‘nalishi
        <select v-model="direction">
          <option value="">Barcha yo‘nalishlar</option>
          <option v-for="value in directions" :key="value" :value="value">{{ value }}</option>
        </select>
      </label>
      <label>
        API egasi
        <select v-model="owner">
          <option value="">Barcha tizimlar</option>
          <option v-for="value in owners" :key="value" :value="value">{{ value }}</option>
        </select>
      </label>
      <p class="reference-count" role="status">{{ filteredIntegrations.length }} / {{ voucherIntegrations.length }} ta</p>
    </div>

    <div class="reference-grid" role="region" aria-label="API jadvali" tabindex="0">
      <table>
        <thead>
          <tr>
            <th v-for="column in integrationColumns" :key="column.key" :class="column.key" scope="col">
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredIntegrations" :key="item.id">
            <th class="id" scope="row">{{ item.id }}</th>
            <td v-for="column in integrationColumns.slice(1)" :key="column.key" :class="column.key">
              <span
                v-if="column.key === 'direction'"
                class="direction-label"
                :class="{ 'direction-provider': item.direction === 'BTV API beradi' }"
              >{{ item.direction }}</span>
              <template v-else>{{ item[column.key] }}</template>
            </td>
          </tr>
          <tr v-if="!filteredIntegrations.length">
            <td class="reference-empty" :colspan="integrationColumns.length">
              <p>Qidiruv bo‘yicha integratsiya topilmadi.</p>
              <button type="button" @click="resetFilters">Filtrlarni tozalash</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.integration-reference { min-width: 0; overflow: hidden; border: 1px solid var(--border); border-radius: 10px; background: var(--card); }
.reference-header, .reference-toolbar { display: flex; align-items: end; flex-wrap: wrap; gap: 12px; padding: 12px 16px; }
.reference-header { justify-content: space-between; align-items: center; }
.reference-header h3 { font-size: 17px; font-weight: 680; }
.reference-header p, .reference-count { color: var(--muted-foreground); font-size: 13px; }
.reference-header a, .reference-empty button { display: inline-flex; align-items: center; gap: 6px; color: var(--primary); font-size: 13px; font-weight: 600; }
.reference-header a:hover, .reference-empty button:hover { text-decoration: underline; }
.reference-toolbar { border-block: 1px solid var(--border); }
.reference-toolbar label { display: grid; gap: 4px; min-width: 0; font-size: 12px; font-weight: 600; }
.reference-toolbar select, .search-control { min-height: 36px; border: 1px solid var(--border); border-radius: 6px; background: var(--background); font-size: 13px; font-weight: 400; }
.reference-toolbar select { width: 100%; max-width: 240px; padding: 0 8px; }
.reference-search { flex: 1 1 180px; max-width: 330px; }
.search-control { display: flex; align-items: center; gap: 8px; padding-inline: 9px; color: var(--muted-foreground); }
.search-control:focus-within { outline: 2px solid var(--ring); outline-offset: 1px; }
.search-control input { min-width: 0; width: 100%; color: var(--foreground); outline: none; }
.reference-count { margin-inline-start: auto; padding-block: 8px; white-space: nowrap; }
.reference-grid { overflow: auto; max-height: clamp(240px, calc(100dvh - 400px), 680px); }
table { min-width: 1640px; width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; line-height: 1.45; }
th, td { padding: 9px 10px; border-bottom: 1px solid var(--border); text-align: start; vertical-align: top; overflow-wrap: anywhere; }
th + th, td { border-inline-start: 1px solid var(--border); }
thead th { position: sticky; top: 0; z-index: 2; color: var(--foreground); background: var(--accent); font-size: 12px; font-weight: 700; }
.id { position: sticky; inset-inline-start: 0; min-width: 78px; z-index: 1; background: var(--card); white-space: nowrap; }
thead .id { z-index: 3; background: var(--accent); }
tbody tr:hover :is(th, td) { background: var(--muted); }
.direction { min-width: 140px; }
.owner, .flow, .purpose { min-width: 155px; }
.method, .functional { min-width: 87px; }
.request, .response, .note { min-width: 195px; }
.purpose { font-weight: 650; }
.direction-label { display: inline-block; padding: 3px 6px; border-radius: 4px; background: var(--muted); font-size: 12px; font-weight: 600; }
.direction-provider { color: var(--primary); background: var(--accent); }
.reference-empty { padding: 20px 16px; }
.reference-empty button { margin-top: 6px; }
@media (max-width: 620px) {
  .reference-search { max-width: none; flex-basis: 100%; }
  .reference-toolbar label { max-width: 100%; }
  .reference-count { margin-inline-start: 0; }
}
</style>
