<script setup lang="ts">
import { computed } from 'vue'
import { useGovernanceStore } from '../store'
import { parentOptions, parentRequired, projectKindLabels, type ProjectKind } from '../hierarchy'

const props = defineProps<{ projectId: string }>()
const kind = defineModel<ProjectKind>('kind')
const parentId = defineModel<string>('parentId')
const store = useGovernanceStore()
const activeKind = computed(() => kind.value ?? 'other')
const options = computed(() => parentOptions(store.projects, props.projectId, activeKind.value))
const required = computed(() => parentRequired(activeKind.value))

function changeKind(event: Event) {
  const value = (event.target as HTMLSelectElement).value as ProjectKind
  kind.value = value
  if (!parentOptions(store.projects, props.projectId, value).some(project => project.id === parentId.value)) {
    parentId.value = ''
  }
}
</script>

<template>
  <label class="gov-field">
    Loyiha turi
    <select :value="activeKind" @change="changeKind">
      <option v-for="(label, value) in projectKindLabels" :key="value" :value="value">{{ label }}</option>
    </select>
  </label>
  <label v-if="activeKind !== 'system'" class="gov-field">
    Yuqori turuvchi loyiha{{ required ? '' : ' (ixtiyoriy)' }}
    <select v-model="parentId" :required="required">
      <option value="">{{ required ? 'Tanlang' : 'Bog‘lanmagan' }}</option>
      <option v-for="project in options" :key="project.id" :value="project.id">
        {{ project.title }} · {{ project.id }}
      </option>
    </select>
    <small v-if="required && !options.length">
      {{ activeKind === 'module' ? 'Avval tizim turidagi loyiha yarating.' : 'Avval modul yoki submodul turidagi loyiha yarating.' }}
    </small>
  </label>
</template>
