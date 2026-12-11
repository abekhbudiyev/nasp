<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight, Box, ChevronDown, ChevronRight, Layers3, List, Monitor, Pencil, Plus, SlidersHorizontal, Unlink } from 'lucide-vue-next'
import SystemRegistryEditor from './SystemRegistryEditor.vue'
import RegistryNavigator from './RegistryNavigator.vue'
import RegistryModuleCards from './RegistryModuleCards.vue'
import RegistryNavigatorDirectory from './RegistryNavigatorDirectory.vue'
import { useGovernanceStore } from '../store'
import { projectKindLabels, registryTreeRows } from '../hierarchy'
import { systemAncestors, systemBranchIds, systemStatuses, type SystemRecord } from '../system-registry'
import { publicRegistryLocation, publicSystemCatalog } from '../public-system-registry'
import { navigatorQuery, navigatorView, type NavigatorView } from '../registry-navigation'
import { linkedProjectTotals, passportAmounts, passportDates, passportPeople } from '../system-passport'
import { money, stageTitle } from '../domain'

const props = defineProps<{ base: string; recordId: string }>()
const store = useGovernanceStore()
const route = useRoute()
const router = useRouter()
const editor = ref<InstanceType<typeof SystemRegistryEditor>>()
const query = ref('')
const view = computed(() => navigatorView(route.query.view, true))
const status = ref('')
const unit = ref('')
const showFilters = ref(false)
const openPreview = ref('')
const collapsed = ref(new Set<string>())
const projectId = ref('')
const feedback = ref('')
const failed = ref(false)
const icons = { system: Monitor, module: Layers3, submodule: Box }
const passportSections = { overview: 'Umumiy', finance: 'Mablag‘', projects: 'Loyihalar' } as const
const section = computed(() => route.query.section === 'finance' || route.query.section === 'projects' ? route.query.section : 'overview')
const registryPath = computed(() => `${props.base}/registry`)
const current = computed(() => store.systemRegistry.find(record => record.id === props.recordId))
const ancestors = computed(() => current.value ? systemAncestors(store.systemRegistry, current.value) : [])
const children = computed(() => store.systemRegistry.filter(record => record.parentId === props.recordId))
const linkedProjects = computed(() => store.projects.filter(project => project.systemRecordId === props.recordId))
const branch = computed(() => systemBranchIds(store.systemRegistry, props.recordId))
const branchProjects = computed(() => store.projects.filter(project => project.systemRecordId && branch.value.has(project.systemRecordId)))
const descendantProjects = computed(() => branchProjects.value.filter(project => project.systemRecordId !== props.recordId))
const projectTotals = computed(() => linkedProjectTotals(branchProjects.value, store.acts))
const hasFinances = computed(() => {
  const passport = current.value?.passport
  return Boolean(passport && (
    Object.values(passport.amounts).some(value => value !== null) ||
    passport.fundingSource || passport.financeAsOf || passport.financeSource || projectTotals.value.projectCount
  ))
})
const projectInitiators = computed(() => Array.from(new Set(branchProjects.value.map(project => project.organization).filter(Boolean))))
const balances = computed(() => {
  const amounts = current.value?.passport.amounts
  return amounts && amounts.approvedBudget !== null && amounts.paidAmount !== null
    ? amounts.approvedBudget - amounts.paidAmount
    : null
})
const availableProjects = computed(() => store.projects.filter(project => !project.systemRecordId && store.canEditHierarchy(project)))
const units = computed(() => new Map(store.systemRegistry
  .filter(record => record.unitId)
  .map(record => [record.unitId, store.registryUnitName(record)])))
const listFilters = computed(() => view.value === 'list' || view.value === 'tree')
const hasFilters = computed(() => Boolean(query.value.trim() || (listFilters.value && (status.value || unit.value))))
const matched = computed(() => {
  const term = query.value.trim().toLowerCase()
  return store.systemRegistry.filter(record =>
    `${record.title} ${record.abbreviation} ${record.purpose} ${record.services} ${record.passport.people.initiator} ${record.passport.people.developer} ${record.legalBasis} ${record.passport.basisNumber} ${record.integrations} ${record.documents.map(document => document.title).join(' ')}`.toLowerCase().includes(term)
    && (!listFilters.value || ((!status.value || record.status === status.value) && (!unit.value || record.unitId === unit.value))),
  )
})
const catalogCards = computed(() => hasFilters.value ? matched.value : matched.value.filter(record => record.parentId === 'yami-h'))
const directoryEntries = computed(() => {
  const records = matched.value
  if (view.value === 'integrations') return records.filter(record => record.integrations).map(record => ({
    id: record.id, title: title(record), description: record.integrations,
  }))
  if (view.value === 'documents') return records.filter(record => record.legalBasis || record.documents.length || record.passport.basisUrl).map(record => ({
    id: record.id, title: title(record),
    description: [record.legalBasis, record.passport.basisNumber, record.passport.basisDate].filter(Boolean).join(' · '),
    links: record.passport.basisUrl
      ? [{ title: 'Asos hujjati', url: record.passport.basisUrl }, ...record.documents]
      : record.documents,
  }))
  return records.map(record => ({ id: record.id, title: title(record), description: record.services || record.purpose }))
})
const statistics = computed(() => [
  { label: 'Tizimlar', value: matched.value.filter(record => record.kind === 'system').length },
  { label: 'Modullar', value: matched.value.filter(record => record.kind === 'module').length },
  { label: 'Submodullar', value: matched.value.filter(record => record.kind === 'submodule').length },
  { label: 'Bog‘langan loyihalar', value: store.projects.filter(project => matched.value.some(record => record.id === project.systemRecordId)).length },
])
const rows = computed(() => {
  if (view.value === 'list') return matched.value.map(record => ({ record, depth: 0, children: 0, expanded: false }))
  return registryTreeRows(store.systemRegistry, matched.value, hasFilters.value, collapsed.value)
})
const publicLocation = computed(() => publicRegistryLocation(
  publicSystemCatalog.some(record => record.id === props.recordId) ? props.recordId : undefined,
  navigatorView(view.value, false),
))

watch(() => props.recordId, () => {
  projectId.value = ''
  feedback.value = ''
  failed.value = false
})

function toggle(id: string) {
  if (collapsed.value.has(id)) collapsed.value.delete(id)
  else collapsed.value.add(id)
}

function resetFilters() {
  query.value = ''
  status.value = ''
  unit.value = ''
}

function togglePreview(id: string) {
  openPreview.value = openPreview.value === id ? '' : id
}

function title(record: SystemRecord) {
  return record.abbreviation || record.title
}

function amount(value: number | null) {
  return value === null ? 'Kiritilmagan' : money(value)
}

function developmentPeriod(record: SystemRecord) {
  const { actualStart, actualEnd, plannedStart, plannedEnd } = record.passport.dates
  const start = actualStart || plannedStart
  const end = actualEnd || plannedEnd
  if (start && end) {
    if (!actualStart && !actualEnd) return `${start} – ${end} · reja`
    return `${start}${actualStart ? '' : ' (reja)'} – ${end}${actualEnd ? '' : ' (reja)'}`
  }
  if (start) return `${start} · ${actualStart ? 'boshlangan' : 'reja'}`
  return end ? `${end} · ${actualEnd ? 'yakun' : 'reja'}` : ''
}

function moduleTitle(id?: string) {
  const record = store.systemRegistry.find(item => item.id === id)
  return record ? title(record) : ''
}

function registryLocation(id?: string, targetSection: keyof typeof passportSections = 'overview') {
  return {
    path: id ? `${registryPath.value}/${id}` : registryPath.value,
    query: { view: navigatorQuery(view.value), section: id && targetSection !== 'overview' ? targetSection : undefined },
  }
}

function changeView(next: NavigatorView) {
  router.replace({ query: { ...route.query, view: navigatorQuery(next) } })
}

function linkProject(id: string, recordId: string) {
  try {
    store.linkSystemRecord(id, recordId)
    projectId.value = ''
    failed.value = false
    feedback.value = recordId ? 'Loyiha kartaga bog‘landi.' : 'Loyiha bog‘lanishi olib tashlandi.'
  } catch (error) {
    failed.value = true
    feedback.value = error instanceof Error ? error.message : 'Bog‘lanishni saqlab bo‘lmadi.'
  }
}
</script>

<template>
  <section class="system-registry" aria-label="Axborot tizimlari reyestri">
    <template v-if="!recordId">
      <RegistryNavigator v-model:query="query" :view="view" internal @change-view="changeView">
        <template #actions>
          <RouterLink :to="publicLocation" class="navigator-action-link">Ochiq reyestr <ArrowUpRight :size="15" /></RouterLink>
          <button v-if="store.role === 'admin'" class="gov-primary" type="button" @click="editor?.open()"><Plus :size="16" /> Qo‘shish</button>
        </template>
      </RegistryNavigator>

      <section v-if="view === 'catalog'">
        <div class="navigator-section-heading">
          <h3>{{ hasFilters ? 'Qidiruv natijalari' : 'YaMIH modullari' }}</h3>
          <div>
            <RouterLink v-if="!hasFilters && store.systemRegistry.some(record => record.id === 'yami-h')" :to="registryLocation('yami-h')" class="navigator-action-link">YaMIH pasporti <ArrowUpRight :size="14" /></RouterLink>
            <button type="button" @click="changeView('list')"><List :size="15" /> Ro‘yxat</button>
          </div>
        </div>
        <RegistryModuleCards :entries="catalogCards" :destination="registryLocation" />
      </section>
      <section v-else-if="view === 'services' || view === 'integrations' || view === 'documents'">
        <div class="navigator-section-heading">
          <h3>{{ view === 'services' ? 'Funksiyalar' : view === 'integrations' ? 'Integratsiyalar' : 'Hujjatlar' }}</h3>
        </div>
        <RegistryNavigatorDirectory :entries="directoryEntries" :destination="registryLocation" :empty="view === 'integrations' && !hasFilters ? 'Integratsiya ma’lumotlari kiritilmagan.' : 'Yozuv topilmadi.'" />
      </section>
      <section v-else-if="view === 'statistics'">
        <div class="navigator-section-heading"><h3>Reyestr statistikasi</h3></div>
        <dl class="navigator-stats">
          <div v-for="item in statistics" :key="item.label"><dt>{{ item.label }}</dt><dd>{{ item.value }}</dd></div>
        </dl>
      </section>
      <div v-else class="gov-panel registry-list">
        <div class="registry-controls">
          <h3>{{ view === 'tree' ? 'Ekotizim xaritasi' : 'Tizimlar ro‘yxati' }}</h3>
          <button type="button" :aria-expanded="showFilters" aria-controls="registry-filter-controls" @click="showFilters = !showFilters">
            <SlidersHorizontal :size="15" /> Filtrlar<template v-if="status || unit"> ({{ Number(Boolean(status)) + Number(Boolean(unit)) }})</template>
          </button>
          <button v-if="view === 'tree'" type="button" @click="changeView('list')"><List :size="15" /> Ro‘yxat</button>
        </div>
        <div v-show="showFilters" id="registry-filter-controls" class="registry-filter-controls">
          <select v-model="status" aria-label="Tizim holati">
            <option value="">Barcha holatlar</option>
            <option v-for="(label, value) in systemStatuses" :key="value" :value="value">{{ label }}</option>
          </select>
          <select v-model="unit" aria-label="Mas’ul bo‘linma">
            <option value="">Barcha bo‘linmalar</option>
            <option v-for="[id, name] in units" :key="id" :value="id">{{ name }}</option>
          </select>
          <button v-if="hasFilters" type="button" @click="resetFilters">Tozalash</button>
        </div>
        <div v-if="rows.length" class="registry-columns" aria-hidden="true">
          <span>Tizim yoki modul</span><span>Ishlab chiquvchi / muddat</span><span>Budjet / to‘lov</span><span></span>
        </div>
        <ul v-if="rows.length" class="registry-rows">
          <li v-for="row in rows" :key="row.record.id" class="registry-row" :class="{ 'registry-root': view === 'tree' && row.depth === 0 }">
            <div class="registry-row-name" :class="{ 'registry-nested': row.depth > 0 }" :style="{ '--depth': Math.min(row.depth, 6) }">
              <template v-if="view === 'tree'">
                <button v-if="row.children && !hasFilters" class="registry-toggle" type="button" :aria-expanded="row.expanded"
                  :aria-label="`${title(row.record)} tarmog‘ini ${row.expanded ? 'yig‘ish' : 'ochish'}`" @click="toggle(row.record.id)">
                  <ChevronDown v-if="row.expanded" :size="16" /><ChevronRight v-else :size="16" />
                </button>
                <span v-else class="registry-toggle" aria-hidden="true"></span>
              </template>
              <span class="registry-icon" :data-kind="row.record.kind"><component :is="icons[row.record.kind]" :size="19" /></span>
              <div>
                <RouterLink :to="registryLocation(row.record.id)" class="registry-name">{{ title(row.record) }} <ArrowUpRight :size="13" /></RouterLink>
                <div class="registry-row-badges">
                  <span class="registry-kind" :data-kind="row.record.kind">{{ projectKindLabels[row.record.kind] }}</span>
                  <span class="registry-status" :data-status="row.record.status">{{ systemStatuses[row.record.status] }}</span>
                  <small v-if="row.record.demo">Demo</small>
                </div>
              </div>
            </div>
            <div class="registry-row-brief">
              <strong v-if="row.record.passport.people.developer">{{ row.record.passport.people.developer }}</strong>
              <span v-if="developmentPeriod(row.record)">{{ developmentPeriod(row.record) }}</span>
            </div>
            <div class="registry-row-brief registry-row-finance">
              <strong v-if="row.record.passport.amounts.approvedBudget !== null">{{ amount(row.record.passport.amounts.approvedBudget) }} budjet</strong>
              <span v-if="row.record.passport.amounts.paidAmount !== null">{{ amount(row.record.passport.amounts.paidAmount) }} to‘langan</span>
            </div>
            <button type="button" class="registry-preview-toggle" :aria-expanded="openPreview === row.record.id"
              :aria-controls="`registry-preview-${row.record.id}`" :aria-label="`${title(row.record)} tafsilotlari`" @click="togglePreview(row.record.id)">
              <ChevronDown v-if="openPreview === row.record.id" :size="15" /><ChevronRight v-else :size="15" />
              Tafsilotlar
            </button>
            <div v-show="openPreview === row.record.id" :id="`registry-preview-${row.record.id}`" class="registry-row-preview">
              <strong v-if="row.record.abbreviation">{{ row.record.title }}</strong>
              <p>{{ row.record.purpose }}</p>
              <dl class="registry-brief-facts">
                <div v-if="row.record.passport.people.initiator"><dt>Tashabbuskor</dt><dd>{{ row.record.passport.people.initiator }}</dd></div>
                <div v-if="row.record.unitId"><dt>Mas’ul bo‘linma</dt><dd>{{ store.registryUnitName(row.record) }}</dd></div>
                <div v-if="row.record.legalBasis || row.record.passport.basisNumber"><dt>Asos</dt><dd>{{ [row.record.legalBasis, row.record.passport.basisNumber].filter(Boolean).join(' · ') }}</dd></div>
                <div v-if="row.record.launchedOn"><dt>Ishga tushirilgan</dt><dd>{{ row.record.launchedOn }}</dd></div>
              </dl>
              <RouterLink :to="registryLocation(row.record.id)">Pasportni ochish <ArrowUpRight :size="13" /></RouterLink>
            </div>
          </li>
        </ul>
        <div v-else class="gov-empty">
          <p>{{ hasFilters ? 'Qidiruv va filtrlar bo‘yicha yozuv topilmadi.' : 'Reyestrda hali yozuvlar yo‘q.' }}</p>
          <button v-if="hasFilters" type="button" @click="resetFilters">Filtrlarni tozalash</button>
        </div>
      </div>
    </template>

    <template v-else-if="current">
      <nav class="registry-ancestry" aria-label="Reyestrdagi joylashuvi">
        <RouterLink :to="registryLocation()"><ArrowLeft :size="15" /> Reyestr</RouterLink>
        <template v-for="parent in ancestors" :key="parent.id">
          <ChevronRight :size="13" /><RouterLink :to="registryLocation(parent.id)">{{ title(parent) }}</RouterLink>
        </template>
        <RouterLink :to="publicLocation" class="registry-public-link">Ochiq reyestr <ArrowUpRight :size="14" /></RouterLink>
      </nav>
      <header class="gov-panel registry-profile">
        <div class="registry-profile-heading">
          <span class="registry-icon" :data-kind="current.kind"><component :is="icons[current.kind]" :size="25" /></span>
          <div>
            <div class="registry-profile-label">{{ projectKindLabels[current.kind] }}<template v-if="current.demo"> · Shartli demo ma’lumot</template></div>
            <h2>{{ title(current) }}</h2>
            <p v-if="current.abbreviation" class="registry-full-title">{{ current.title }}</p>
          </div>
          <span class="registry-status" :data-status="current.status">{{ systemStatuses[current.status] }}</span>
          <button v-if="store.role === 'admin'" type="button" @click="editor?.open(current)"><Pencil :size="15" /> Tahrirlash</button>
        </div>
        <p class="registry-purpose">{{ current.purpose }}</p>
      </header>

      <nav class="registry-section-nav" aria-label="Tizim pasporti bo‘limlari">
        <RouterLink v-for="(label, key) in passportSections" :key="key" :to="registryLocation(current.id, key)"
          :aria-current="section === key ? 'page' : undefined" replace>{{ label }}<small v-if="key === 'projects' && branchProjects.length">{{ branchProjects.length }}</small></RouterLink>
      </nav>

      <div v-if="section !== 'projects'" class="registry-details" :class="{ 'registry-detail-single': section === 'finance' }">
        <section v-if="section === 'overview' && (current.legalBasis || current.passport.basisNumber || current.passport.basisDate || current.passport.basisClause || current.passport.basisUrl || current.passport.expectedResults || current.passport.measuredResults)" class="gov-panel gov-pad">
          <h3>Maqsad va ishlab chiqish asosi</h3>
          <dl>
            <div v-if="current.legalBasis"><dt>Asos hujjati</dt><dd>{{ current.legalBasis }}</dd></div>
            <div v-if="current.passport.basisNumber || current.passport.basisDate || current.passport.basisClause"><dt>Rekvizitlar</dt><dd>{{ [current.passport.basisNumber, current.passport.basisDate, current.passport.basisClause].filter(Boolean).join(' · ') }}</dd></div>
            <div v-if="current.passport.basisUrl"><dt>Manba</dt><dd><a :href="current.passport.basisUrl" target="_blank" rel="noopener noreferrer">Asos hujjatini ochish <ArrowUpRight :size="13" /></a></dd></div>
            <div v-if="current.passport.expectedResults"><dt>Kutilgan natijalar</dt><dd>{{ current.passport.expectedResults }}</dd></div>
            <div v-if="current.passport.measuredResults"><dt>O‘lchangan natijalar</dt><dd>{{ current.passport.measuredResults }}</dd></div>
          </dl>
        </section>
        <section v-if="section === 'overview' && (Object.values(current.passport.people).some(Boolean) || projectInitiators.length || current.unitId || current.businessOwner || current.technicalOwner || current.provider)" class="gov-panel gov-pad">
          <h3>Mas’ullar</h3>
          <dl>
            <template v-for="(label, key) in passportPeople" :key="key">
              <div v-if="current.passport.people[key]"><dt>{{ label }}</dt><dd>{{ current.passport.people[key] }}</dd></div>
            </template>
            <div v-if="current.unitId"><dt>Mas’ul bo‘linma</dt><dd>{{ store.registryUnitName(current) }}</dd></div>
            <div v-if="current.businessOwner"><dt>Biznes egasi</dt><dd>{{ current.businessOwner }}</dd></div>
            <div v-if="current.technicalOwner"><dt>Texnik mas’ul</dt><dd>{{ current.technicalOwner }}</dd></div>
            <div v-if="current.provider"><dt>Xizmat ko‘rsatuvchi tashkilot</dt><dd>{{ current.provider }}</dd></div>
            <div v-if="projectInitiators.length"><dt>Bog‘langan loyihalar tashabbuskorlari · demo</dt><dd>{{ projectInitiators.join('\n') }}</dd></div>
          </dl>
        </section>
        <section v-if="section === 'overview' && (Object.values(current.passport.dates).some(Boolean) || current.launchedOn || current.passport.milestones)" class="gov-panel gov-pad">
          <h3>Muddatlar</h3>
          <dl class="registry-fact-grid">
            <template v-for="(label, key) in passportDates" :key="key">
              <div v-if="current.passport.dates[key]"><dt>{{ label }}</dt><dd>{{ current.passport.dates[key] }}</dd></div>
            </template>
            <div v-if="current.launchedOn"><dt>Ishga tushirilgan sana</dt><dd>{{ current.launchedOn }}</dd></div>
            <div v-if="current.passport.dateSource" class="registry-wide"><dt>Sanalar manbasi</dt><dd>{{ current.passport.dateSource }}</dd></div>
            <div v-if="current.passport.milestones" class="registry-wide"><dt>Yirik yangilanishlar tarixi</dt><dd>{{ current.passport.milestones }}</dd></div>
          </dl>
        </section>
        <section v-if="section === 'finance'" class="gov-panel gov-pad">
          <h3>Moliyalashtirish</h3>
          <p v-if="!hasFinances" class="gov-muted">Moliyaviy ma’lumot kiritilmagan.</p>
          <dl v-else class="registry-fact-grid">
            <template v-for="(label, key) in passportAmounts" :key="key">
              <div v-if="current.passport.amounts[key] !== null"><dt>{{ label }}</dt><dd>{{ amount(current.passport.amounts[key]) }}</dd></div>
            </template>
            <div v-if="balances !== null"><dt>Budjet qoldig‘i</dt><dd>{{ amount(balances) }}</dd></div>
            <div v-if="current.passport.fundingSource"><dt>Moliyalashtirish manbasi</dt><dd>{{ current.passport.fundingSource }}</dd></div>
            <div v-if="current.passport.financeAsOf"><dt>Hisobot sanasi</dt><dd>{{ current.passport.financeAsOf }}</dd></div>
            <div v-if="current.passport.financeSource"><dt>Summalar manbasi</dt><dd>{{ current.passport.financeSource }}</dd></div>
          </dl>
          <div v-if="projectTotals.projectCount" class="registry-derived-finance">
            <h4>Bog‘langan loyihalar bo‘yicha hisob · demo</h4>
            <p>{{ projectTotals.projectCount }} ta loyiha · quyi modullar bilan</p>
            <dl class="registry-fact-grid">
              <div><dt>Loyiha kartalaridagi qiymat</dt><dd>{{ money(projectTotals.projectBudget) }}</dd></div>
              <div><dt>Tasdiqlangan dalolatnomalar</dt><dd>{{ money(projectTotals.accepted) }}</dd></div>
              <div><dt>Moliyalashtirilgan dalolatnomalar</dt><dd>{{ money(projectTotals.funded) }}</dd></div>
              <div v-if="projectTotals.fundedOn"><dt>So‘nggi moliyalashtirish sanasi</dt><dd>{{ projectTotals.fundedOn }}</dd></div>
            </dl>
          </div>
        </section>
        <section v-if="section === 'overview' && (current.services || current.audience || current.coverage || current.accessUrl || current.accessInstructions || current.support)" class="gov-panel gov-pad">
          <h3>Xizmatlar va kirish</h3>
          <dl>
            <div v-if="current.services"><dt>Xizmatlar</dt><dd>{{ current.services }}</dd></div>
            <div v-if="current.audience"><dt>Foydalanuvchilar</dt><dd>{{ current.audience }}</dd></div>
            <div v-if="current.coverage"><dt>Hududiy qamrov</dt><dd>{{ current.coverage }}</dd></div>
            <div v-if="current.accessUrl"><dt>Kirish manzili</dt><dd><a :href="current.accessUrl" target="_blank" rel="noopener noreferrer">Tizimga o‘tish <ArrowUpRight :size="14" /></a></dd></div>
            <div v-if="current.accessInstructions"><dt>Kirish va ruxsat olish tartibi</dt><dd>{{ current.accessInstructions }}</dd></div>
            <div v-if="current.support"><dt>Texnik yordam</dt><dd>{{ current.support }}</dd></div>
          </dl>
        </section>
        <section v-if="section === 'overview' && (current.integrations || current.dataOwner || current.documents.length || current.updatedOn || current.reviewedOn)" class="gov-panel gov-pad">
          <h3>Integratsiyalar va hujjatlar</h3>
          <dl>
            <div v-if="current.integrations"><dt>Integratsiyalar</dt><dd>{{ current.integrations }}</dd></div>
            <div v-if="current.dataOwner"><dt>Ma’lumotlar egasi va manbasi</dt><dd>{{ current.dataOwner }}</dd></div>
            <div v-if="current.documents.length"><dt>Hujjatlar</dt><dd v-for="(document, index) in current.documents" :key="index"><a :href="document.url" target="_blank" rel="noopener noreferrer">{{ document.title }} <ArrowUpRight :size="13" /></a></dd></div>
            <div v-if="current.updatedOn"><dt>Pasport yangilangan sana</dt><dd>{{ current.updatedOn }}</dd></div>
            <div v-if="current.reviewedOn"><dt>So‘nggi tekshirilgan sana</dt><dd>{{ current.reviewedOn }}</dd></div>
          </dl>
        </section>
      </div>

      <section v-if="section === 'overview' && (children.length || store.role === 'admin')" class="gov-panel gov-pad">
        <div class="gov-panel-title">
          <h3>Quyi modullar</h3>
          <button v-if="store.role === 'admin'" type="button" @click="editor?.open(undefined, current)"><Plus :size="15" /> Quyi modul qo‘shish</button>
        </div>
        <RouterLink v-for="child in children" :key="child.id" :to="registryLocation(child.id)" class="registry-related">
          <span class="registry-icon" :data-kind="child.kind"><component :is="icons[child.kind]" :size="17" /></span>
          <span><strong>{{ title(child) }}</strong><small>{{ child.purpose }}</small></span>
          <span class="registry-status" :data-status="child.status">{{ systemStatuses[child.status] }}</span>
          <ArrowUpRight :size="15" />
        </RouterLink>
      </section>

      <section v-if="section === 'projects'" class="gov-panel gov-pad">
        <div class="gov-panel-title"><h3>Bog‘langan loyihalar</h3></div>
        <p v-if="!branchProjects.length" class="gov-muted">Bu karta va quyi modullariga hali loyiha bog‘lanmagan.</p>
        <div v-for="project in linkedProjects" :key="project.id" class="registry-related">
          <RouterLink :to="`${base}/projects/${project.id}`"><strong>{{ project.title }}</strong><small>{{ project.id }}<template v-if="project.expectedEnd"> · Muddat {{ project.expectedEnd }}</template></small></RouterLink>
          <span class="gov-status" :data-state="project.stage">{{ stageTitle(project.stage) }}</span>
          <button v-if="store.canEditHierarchy(project)" type="button" :aria-label="`${project.title} bog‘lanishini olib tashlash`" title="Bog‘lanishni olib tashlash" @click="linkProject(project.id, '')"><Unlink :size="15" /></button>
        </div>
        <template v-if="descendantProjects.length">
          <h4 class="registry-descendant-heading">Quyi modullar loyihalari</h4>
          <div v-for="project in descendantProjects" :key="project.id" class="registry-related">
            <RouterLink :to="`${base}/projects/${project.id}`"><strong>{{ project.title }}</strong><small>{{ project.id }} · {{ moduleTitle(project.systemRecordId) }}<template v-if="project.expectedEnd"> · Muddat {{ project.expectedEnd }}</template></small></RouterLink>
            <span class="gov-status" :data-state="project.stage">{{ stageTitle(project.stage) }}</span>
          </div>
        </template>
        <form v-if="availableProjects.length" class="registry-link-form" @submit.prevent="linkProject(projectId, recordId)">
          <label class="gov-field">Bog‘lanmagan loyiha
            <select v-model="projectId" required>
              <option value="">Loyihani tanlang</option>
              <option v-for="project in availableProjects" :key="project.id" :value="project.id">{{ project.title }} · {{ project.id }}</option>
            </select>
          </label>
          <button type="submit">Loyihani bog‘lash</button>
        </form>
        <p v-if="feedback" :class="failed ? 'gov-warning' : 'gov-success'" :role="failed ? 'alert' : 'status'">{{ feedback }}</p>
      </section>
    </template>
    <p v-else class="gov-empty">Reyestr kartasi topilmadi. <RouterLink :to="registryLocation()">Reyestrga qaytish</RouterLink></p>

    <SystemRegistryEditor ref="editor" @saved="record => router.push(registryLocation(record.id))" />
  </section>
</template>

<style scoped src="./system-registry.css"></style>
