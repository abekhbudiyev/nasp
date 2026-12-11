<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowUpRight, Box, ChevronDown, ChevronRight, FileText, Layers3, Monitor, Pencil, Plus, Search } from 'lucide-vue-next'
import { useGovernanceStore } from '../store'
import { stageTitle, type Project } from '../domain'
import { projectKindLabels } from '../hierarchy'

defineProps<{ base: string }>()
const emit = defineEmits<{ add: [parent: Project]; edit: [project: Project] }>()
const store = useGovernanceStore()
const query = ref('')
const collapsed = ref(new Set<string>())
const icons = { system: Monitor, module: Layers3, submodule: Box, other: FileText }
const summary = computed(() => [
  { label: 'Tizimlar', icon: Monitor, kind: 'system', count: store.projects.filter(p => p.kind === 'system').length },
  { label: 'Modullar', icon: Layers3, kind: 'module', count: store.projects.filter(p => p.kind === 'module').length },
  { label: 'Submodullar', icon: Box, kind: 'submodule', count: store.projects.filter(p => p.kind === 'submodule').length },
  { label: 'Tizimga bog‘lanmagan', icon: FileText, kind: 'other', count: store.projects.filter(p => !p.parentId && (p.kind ?? 'other') === 'other').length },
])

const search = computed(() => query.value.trim().toLowerCase())
const rows = computed(() => {
  const byId = new Map(store.projects.map(project => [project.id, project]))
  const included = new Set<string>()
  if (search.value) {
    for (const project of store.projects) {
      if (!`${project.title} ${project.id}`.toLowerCase().includes(search.value)) continue
      for (let ancestor: Project | undefined = project; ancestor && !included.has(ancestor.id); ancestor = byId.get(ancestor.parentId ?? '')) {
        included.add(ancestor.id)
      }
    }
  }

  const children = new Map<string, Project[]>()
  for (const project of store.projects) {
    if (search.value && !included.has(project.id)) continue
    const parentId = byId.has(project.parentId ?? '') ? project.parentId! : ''
    const siblings = children.get(parentId) ?? []
    siblings.push(project)
    children.set(parentId, siblings)
  }

  const result: { project: Project; level: number; expanded: boolean; childCount: number }[] = []
  function append(project: Project, level: number) {
    const descendants = children.get(project.id) ?? []
    const expanded = Boolean(search.value) || !collapsed.value.has(project.id)
    result.push({ project, level, expanded, childCount: descendants.length })
    if (expanded) descendants.forEach(child => append(child, level + 1))
  }
  const roots = children.get('') ?? []
  roots.filter(project => project.kind === 'system').forEach(project => append(project, 0))
  roots.filter(project => project.kind !== 'system').forEach(project => append(project, 0))
  return result
})

function toggle(id: string) {
  if (collapsed.value.has(id)) collapsed.value.delete(id)
  else collapsed.value.add(id)
}
</script>

<template>
  <section class="gov-hierarchy" aria-label="Loyihalar ierarxiyasi">
    <div class="hierarchy-summary">
      <article v-for="item in summary" :key="item.kind">
        <span class="hierarchy-icon" :data-kind="item.kind"><component :is="item.icon" :size="18" /></span>
        <div><span>{{ item.label }}</span><strong>{{ item.count }}</strong></div>
      </article>
    </div>

    <div class="gov-panel hierarchy-panel">
      <div class="hierarchy-toolbar">
        <h2>Loyihalar ierarxiyasi</h2>
        <RouterLink :to="`${base}/projects`" class="hierarchy-list-link">Loyihalar ro‘yxati <ArrowUpRight :size="14" /></RouterLink>
        <label class="gov-search">
          <Search :size="16" />
          <input v-model="query" type="search" placeholder="Nomi yoki raqami bo‘yicha qidiring" aria-label="Ierarxiyadan qidirish">
        </label>
      </div>

      <div class="hierarchy-columns" aria-hidden="true">
        <span>Loyiha</span><span>Turi</span><span>Joriy bosqich</span><span></span>
      </div>
      <ul v-if="rows.length" class="hierarchy-list">
        <li v-for="{ project, level, expanded, childCount } in rows" :key="project.id" class="hierarchy-row" :class="{ 'is-system': project.kind === 'system' }">
          <div class="hierarchy-name" :style="{ '--depth': Math.min(level, 6) }">
            <button v-if="childCount && !search" class="hierarchy-toggle" type="button" :aria-expanded="expanded"
              :aria-label="`${project.title} tarmog‘ini ${expanded ? 'yig‘ish' : 'ochish'}`" @click="toggle(project.id)">
              <ChevronDown v-if="expanded" :size="16" /><ChevronRight v-else :size="16" />
            </button>
            <span v-else class="hierarchy-toggle" aria-hidden="true"></span>
            <span class="hierarchy-icon" :data-kind="project.kind ?? 'other'">
              <component :is="icons[project.kind ?? 'other']" :size="17" />
            </span>
            <RouterLink :to="`${base}/projects/${project.id}`">
              <strong>{{ project.title }}</strong>
              <small>{{ project.id }}<template v-if="childCount"> · {{ childCount }} ta quyi loyiha</template></small>
            </RouterLink>
          </div>
          <span class="hierarchy-kind">{{ projectKindLabels[project.kind ?? 'other'] }}</span>
          <span><span class="gov-status" :data-state="project.stage">{{ stageTitle(project.stage) }}</span></span>
          <div class="hierarchy-actions">
            <button v-if="store.role === 'initiator' && project.kind && project.kind !== 'other'" type="button"
              :aria-label="`${project.title} ostiga loyiha qo‘shish`" title="Quyi loyiha qo‘shish" @click="emit('add', project)">
              <Plus :size="16" />
            </button>
            <button v-if="store.canEditHierarchy(project)" type="button" :aria-label="`${project.title} bog‘lanishini tahrirlash`"
              title="Bog‘lanishni tahrirlash" @click="emit('edit', project)">
              <Pencil :size="14" />
            </button>
            <RouterLink :to="`${base}/projects/${project.id}`" :aria-label="`${project.title} kartasini ochish`" title="Loyiha kartasi">
              <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
        </li>
      </ul>
      <p v-else class="gov-empty">{{ search ? 'Qidiruv bo‘yicha loyiha topilmadi.' : 'Loyihalar hali kiritilmagan.' }}</p>
    </div>
  </section>
</template>

<style scoped>
.hierarchy-summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
.hierarchy-summary article { display: flex; align-items: center; gap: 13px; padding: 16px; border: 1px solid var(--border); border-radius: 10px; background: var(--card); }
.hierarchy-summary article > div { display: grid; gap: 4px; font-size: 12px; color: var(--muted-foreground); }
.hierarchy-summary strong { font-size: 24px; line-height: 1; font-weight: 650; color: var(--foreground); }
.hierarchy-icon { width: 34px; height: 34px; display: grid; place-items: center; flex: none; border-radius: 8px; background: var(--muted); color: var(--muted-foreground); }
.hierarchy-icon[data-kind="system"] { color: #146d60; background: #dff3eb; }
.hierarchy-icon[data-kind="module"] { color: #365f98; background: #e8f0fc; }
.hierarchy-icon[data-kind="submodule"] { color: #6c4f94; background: #f0eafa; }
.hierarchy-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 18px; }
.hierarchy-toolbar h2 { margin: 0; font-size: 15px; font-weight: 650; }
.hierarchy-list-link { display: inline-flex; align-items: center; gap: 4px; margin-inline-start: auto; color: var(--muted-foreground); font-size: 12px; }
.hierarchy-list-link:hover { text-decoration: underline; }
.hierarchy-toolbar .gov-search { max-width: 330px; }
.hierarchy-columns, .hierarchy-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(85px, 12%) minmax(118px, 18%) 104px; align-items: center; gap: 12px; padding: 12px 18px; }
.hierarchy-columns { background: var(--muted); color: var(--muted-foreground); font-size: 11px; font-weight: 600; }
.hierarchy-list { margin: 0; padding: 0; list-style: none; }
.hierarchy-row { border-top: 1px solid var(--border); min-height: 64px; }
.hierarchy-row.is-system { background: color-mix(in srgb, #29816c 6%, var(--card)); }
.hierarchy-name { display: flex; align-items: center; gap: 9px; min-width: 0; padding-inline-start: calc(var(--depth) * 22px); }
.hierarchy-name a { min-width: 0; overflow-wrap: anywhere; }
.hierarchy-name a:hover { text-decoration: underline; }
.hierarchy-name strong { display: block; font-size: 13px; font-weight: 620; }
.hierarchy-name small { display: block; margin-top: 3px; color: var(--muted-foreground); font-size: 11px; }
.hierarchy-kind { color: var(--muted-foreground); font-size: 12px; }
.hierarchy-row .hierarchy-toggle, .hierarchy-actions > * { display: grid; place-items: center; padding: 0; min-width: 24px; height: 28px; }
.hierarchy-actions { display: flex; justify-content: flex-end; gap: 4px; }
.hierarchy-actions > * { width: 32px; border: 1px solid var(--border); border-radius: 6px; background: var(--card); color: var(--foreground); }
.hierarchy-actions > *:hover { background: var(--muted); }
@media (max-width: 760px) {
  .hierarchy-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hierarchy-toolbar { flex-wrap: wrap; }
  .hierarchy-toolbar .gov-search { max-width: none; }
  .hierarchy-columns { display: none; }
  .hierarchy-row { grid-template-columns: auto minmax(0, 1fr) auto; gap: 6px 10px; padding: 10px; }
  .hierarchy-name { grid-column: 1 / 3; padding-inline-start: calc(var(--depth) * 8px); }
  .hierarchy-kind { margin-inline-start: 33px; }
  .hierarchy-actions { grid-column: 3; grid-row: 1 / 3; flex-wrap: wrap; max-width: 68px; }
}
</style>
