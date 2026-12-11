<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight, Box, ChevronDown, ChevronRight, Layers3, List, LockKeyhole, Monitor } from 'lucide-vue-next'
import { projectKindLabels, registryTreeRows, systemAncestors } from '../hierarchy'
import { publicRegistryLocation, publicSystemCatalog, systemStatuses } from '../public-system-registry'
import { navigatorQuery, navigatorView, type NavigatorView } from '../registry-navigation'
import RegistryNavigator from './RegistryNavigator.vue'
import RegistryModuleCards from './RegistryModuleCards.vue'
import RegistryNavigatorDirectory from './RegistryNavigatorDirectory.vue'

const props = defineProps<{ recordId: string }>()
const route = useRoute()
const router = useRouter()
const query = ref('')
const collapsed = ref(new Set<string>())
const icons = { system: Monitor, module: Layers3, submodule: Box }
const view = computed(() => navigatorView(route.query.view, false))
const tree = computed(() => view.value === 'tree')
const queryTerm = computed(() => query.value.trim().toLowerCase())
const records = computed(() => publicSystemCatalog.filter(record =>
  `${record.abbreviation ?? ''} ${record.title} ${record.purpose} ${record.services ?? ''}`.toLowerCase().includes(queryTerm.value),
))
const catalogCards = computed(() => queryTerm.value ? records.value : records.value.filter(record => record.parentId === 'yami-h'))
const services = computed(() => records.value.map(record => ({
  id: record.id, title: record.abbreviation || record.title, description: record.services || record.purpose,
})))
const statistics = computed(() => [
  { label: 'Tizimlar', value: records.value.filter(record => record.kind === 'system').length },
  { label: 'Modullar', value: records.value.filter(record => record.kind === 'module').length },
  { label: 'Submodullar', value: records.value.filter(record => record.kind === 'submodule').length },
  { label: 'Foydalanishda', value: records.value.filter(record => record.status === 'operational').length },
])
const rows = computed(() => tree.value
  ? registryTreeRows(publicSystemCatalog, records.value, Boolean(queryTerm.value), collapsed.value)
  : records.value.map(record => ({ record, depth: 0, children: 0, expanded: false })),
)
const current = computed(() => publicSystemCatalog.find(record => record.id === props.recordId))
const ancestors = computed(() => current.value ? systemAncestors(publicSystemCatalog, current.value) : [])
const children = computed(() => publicSystemCatalog.filter(record => record.parentId === props.recordId))
const internalLocation = computed(() => current.value
  ? { name: 'project-governance-registry-detail', params: { recordId: current.value.id }, query: { view: navigatorQuery(view.value) } }
  : { name: 'project-governance-registry', query: { view: navigatorQuery(view.value) } },
)

function location(id?: string) {
  return publicRegistryLocation(id, view.value)
}

function changeView(next: NavigatorView) {
  router.replace(publicRegistryLocation(undefined, next))
}

function toggle(id: string) {
  if (collapsed.value.has(id)) collapsed.value.delete(id)
  else collapsed.value.add(id)
}
</script>

<template>
  <main class="public-registry system-registry">
    <header v-if="recordId" class="registry-intro">
      <div>
        <h1>Axborot tizimlari</h1>
        <span class="public-demo">Namuna reyestr</span>
      </div>
      <RouterLink :to="internalLocation" class="public-internal-link"><LockKeyhole :size="15" /> Ichki reyestr</RouterLink>
    </header>

    <template v-if="!recordId">
      <RegistryNavigator v-model:query="query" :view="view" @change-view="changeView">
        <template #actions>
          <span class="navigator-demo">Namuna reyestr</span>
          <RouterLink :to="internalLocation" class="navigator-action-link"><LockKeyhole :size="15" /> Ichki reyestr</RouterLink>
        </template>
      </RegistryNavigator>
      <section v-if="view === 'catalog'">
        <div class="navigator-section-heading">
          <h3>{{ queryTerm ? 'Qidiruv natijalari' : 'YaMIH modullari' }}</h3>
          <div>
            <RouterLink v-if="!queryTerm" :to="location('yami-h')" class="navigator-action-link">YaMIH pasporti <ArrowUpRight :size="14" /></RouterLink>
            <button type="button" class="navigator-action-link" @click="changeView('list')"><List :size="15" /> Ro‘yxat</button>
          </div>
        </div>
        <RegistryModuleCards :entries="catalogCards" :destination="location" />
      </section>
      <section v-else-if="view === 'services'">
        <div class="navigator-section-heading"><h3>Funksiyalar</h3></div>
        <RegistryNavigatorDirectory :entries="services" :destination="location" empty="Yozuv topilmadi." />
      </section>
      <section v-else-if="view === 'statistics'">
        <div class="navigator-section-heading"><h3>Reyestr statistikasi</h3></div>
        <dl class="navigator-stats">
          <div v-for="item in statistics" :key="item.label"><dt>{{ item.label }}</dt><dd>{{ item.value }}</dd></div>
        </dl>
      </section>
      <section v-else class="registry-list public-panel" aria-label="Ochiq reyestr">
        <div class="public-toolbar">
          <h3>{{ tree ? 'Ekotizim xaritasi' : 'Tizimlar ro‘yxati' }}</h3>
          <button v-if="tree" type="button" class="navigator-action-link" @click="changeView('list')"><List :size="15" /> Ro‘yxat</button>
        </div>
        <ul v-if="rows.length" class="registry-rows">
          <li v-for="{ record, depth, children: count, expanded } in rows" :key="record.id" class="public-row" :class="{ 'registry-root': tree && depth === 0 }">
            <div class="registry-row-name" :class="{ 'registry-nested': depth > 0 }" :style="{ '--depth': Math.min(depth, 6) }">
              <template v-if="tree">
                <button v-if="count && !queryTerm" type="button" class="registry-toggle" :aria-expanded="expanded"
                  :aria-label="`${record.abbreviation || record.title} tarmog‘ini ${expanded ? 'yig‘ish' : 'ochish'}`" @click="toggle(record.id)">
                  <ChevronDown v-if="expanded" :size="15" /><ChevronRight v-else :size="15" />
                </button>
                <span v-else class="registry-toggle" aria-hidden="true"></span>
              </template>
              <span class="registry-icon" :data-kind="record.kind"><component :is="icons[record.kind]" :size="20" /></span>
              <div>
                <RouterLink :to="location(record.id)" class="registry-name">{{ record.abbreviation || record.title }} <ArrowUpRight :size="14" /></RouterLink>
                <small v-if="record.abbreviation">{{ record.title }}</small>
                <p class="public-purpose">{{ record.purpose }}</p>
              </div>
            </div>
            <div class="public-row-status">
              <span class="registry-kind" :data-kind="record.kind">{{ projectKindLabels[record.kind] }}</span>
              <span class="registry-status" :data-status="record.status">{{ systemStatuses[record.status] }}</span>
            </div>
          </li>
        </ul>
        <p v-else class="public-empty">Tizim yoki modul topilmadi.</p>
      </section>
    </template>

    <template v-else>
      <nav class="registry-ancestry" aria-label="Reyestrdagi joylashuvi">
        <RouterLink :to="location()"><ArrowLeft :size="15" /> Ochiq reyestr</RouterLink>
        <template v-for="parent in ancestors" :key="parent.id">
          <ChevronRight :size="13" />
          <RouterLink :to="location(parent.id)">{{ parent.abbreviation || parent.title }}</RouterLink>
        </template>
      </nav>

      <template v-if="current">
        <article class="public-panel registry-profile">
          <div class="registry-profile-heading">
            <span class="registry-icon" :data-kind="current.kind"><component :is="icons[current.kind]" :size="24" /></span>
            <div>
              <div class="registry-profile-label">{{ projectKindLabels[current.kind] }}</div>
              <h2>{{ current.abbreviation || current.title }}</h2>
              <p v-if="current.abbreviation" class="registry-full-title">{{ current.title }}</p>
            </div>
            <span class="registry-status" :data-status="current.status">{{ systemStatuses[current.status] }}</span>
          </div>
          <p class="registry-purpose">{{ current.purpose }}</p>
          <dl v-if="current.services || current.audience" class="public-profile-facts">
            <div v-if="current.services"><dt>Xizmatlar</dt><dd>{{ current.services }}</dd></div>
            <div v-if="current.audience"><dt>Foydalanuvchilar</dt><dd>{{ current.audience }}</dd></div>
          </dl>
        </article>
        <section v-if="children.length" class="public-panel public-child-panel" aria-labelledby="public-modules">
          <h3 id="public-modules">Modullar</h3>
          <RouterLink v-for="child in children" :key="child.id" :to="location(child.id)" class="registry-related">
            <span class="registry-icon" :data-kind="child.kind"><component :is="icons[child.kind]" :size="17" /></span>
            <span><strong>{{ child.title }}</strong><small>{{ child.purpose }}</small></span>
            <ArrowUpRight :size="15" />
          </RouterLink>
        </section>
      </template>
      <p v-else class="public-empty">Tizim yoki modul topilmadi.</p>
    </template>
  </main>
</template>

<style scoped src="./system-registry.css"></style>

<style scoped>
.public-registry { width: min(1080px, 100% - 32px); margin: 28px auto; }
.public-registry h1 { margin: 0; font-size: clamp(23px, 4vw, 32px); line-height: 1.15; font-weight: 660; }
.public-demo { display: block; margin-top: 7px; color: #e3fbfa; font-size: 12px; }
.public-internal-link { display: inline-flex; align-items: center; gap: 6px; padding: 7px 10px; border: 1px solid #ffffff88; border-radius: 7px; font-size: 12px; color: #fff; }
.public-panel { border: 1px solid var(--border); border-radius: 11px; background-color: var(--card); margin-bottom: 14px; }
.public-toolbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding: 14px 17px; }
.public-toolbar h3 { margin: 0; font-size: 15px; font-weight: 650; }
.public-row { display: grid; grid-template-columns: minmax(0, 1fr) 170px; gap: 12px; align-items: start; padding: 13px 17px; border-top: 1px solid var(--border); }
.public-row-status { display: flex; justify-content: end; align-items: center; flex-wrap: wrap; gap: 5px; padding-top: 3px; }
.public-purpose { margin: 4px 0 0; color: var(--muted-foreground); font-size: 12px; line-height: 1.5; }
.public-empty { padding: 20px; color: var(--muted-foreground); font-size: 13px; }
.public-profile-facts { display: flex; flex-wrap: wrap; gap: 12px 28px; border-top: 1px solid var(--border); margin: 0; padding-top: 12px; }
.public-profile-facts dt { font-size: 11px; color: var(--muted-foreground); }
.public-profile-facts dd { margin: 2px 0 0; font-size: 13px; }
.public-child-panel { padding: 16px 22px; }
.public-child-panel h3 { margin: 0 0 8px; font-size: 15px; font-weight: 620; }
.public-registry .registry-toggle { border: 1px solid var(--border); border-radius: 5px; }
.public-registry span.registry-toggle { border: 0; }
@media (max-width: 650px) {
  .public-row { grid-template-columns: 1fr; gap: 4px; }
  .public-row-status { justify-content: start; padding-inline-start: 43px; }
}
</style>
