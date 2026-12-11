export const projectKindLabels = {
  system: 'Tizim',
  module: 'Modul',
  submodule: 'Submodul',
  other: 'Boshqa loyiha',
}

export type ProjectKind = keyof typeof projectKindLabels
export interface ProjectHierarchy {
  kind?: ProjectKind
  parentId?: string
}

type HierarchyProject = ProjectHierarchy & { id: string; title: string }

type RegistryNode = { id: string; parentId: string }

export function systemAncestors<T extends RegistryNode>(records: readonly T[], record: T) {
  const parents: T[] = []
  const byId = new Map(records.map(item => [item.id, item]))
  const visited = new Set([record.id])
  for (let parent = byId.get(record.parentId); parent && !visited.has(parent.id); parent = byId.get(parent.parentId)) {
    visited.add(parent.id)
    parents.unshift(parent)
  }
  return parents
}

export function registryTreeRows<T extends RegistryNode>(records: readonly T[], matches: readonly T[], showMatches: boolean, collapsed: ReadonlySet<string>) {
  const included = new Set(matches.map(record => record.id))
  if (showMatches) {
    for (const record of matches) {
      for (const parent of systemAncestors(records, record)) included.add(parent.id)
    }
  }
  const byParent = new Map<string, T[]>()
  for (const record of records) {
    if (!included.has(record.id)) continue
    const siblings = byParent.get(record.parentId) ?? []
    siblings.push(record)
    byParent.set(record.parentId, siblings)
  }
  const result: { record: T; depth: number; children: number; expanded: boolean }[] = []
  function visit(record: T, depth: number) {
    const children = byParent.get(record.id) ?? []
    const expanded = showMatches || !collapsed.has(record.id)
    result.push({ record, depth, children: children.length, expanded })
    if (expanded) children.forEach(child => visit(child, depth + 1))
  }
  byParent.get('')?.forEach(record => visit(record, 0))
  return result
}

const parentKinds: Record<ProjectKind, ProjectKind[]> = {
  system: [],
  module: ['system'],
  submodule: ['module', 'submodule'],
  other: ['system', 'module', 'submodule'],
}

export function parentRequired(kind: ProjectKind) {
  return kind === 'module' || kind === 'submodule'
}

export function parentOptions<T extends HierarchyProject>(projects: T[], id: string, kind: ProjectKind) {
  const byId = new Map(projects.map(project => [project.id, project]))
  return projects.filter(project => {
    if (!parentKinds[kind].includes(project.kind ?? 'other')) return false
    const visited = new Set([id])
    for (let parent: HierarchyProject | undefined = project; parent; parent = byId.get(parent.parentId ?? '')) {
      if (visited.has(parent.id)) return false
      visited.add(parent.id)
    }
    return true
  })
}

export function validateHierarchy(projects: HierarchyProject[], id: string, values: ProjectHierarchy) {
  const { kind = 'other', parentId = '' } = values
  if (!Object.prototype.hasOwnProperty.call(projectKindLabels, kind)) throw new Error('Loyiha turini tanlang.')
  if (parentRequired(kind) && !parentId) throw new Error('Yuqori turuvchi loyihani tanlang.')
  if (parentId && !parentOptions(projects, id, kind).some(project => project.id === parentId)) {
    throw new Error('Yuqori turuvchi loyiha turga mos kelishi va joriy loyihaning avlodi bo‘lmasligi kerak.')
  }
  if (projects.some(project => project.parentId === id && !parentKinds[project.kind ?? 'other'].includes(kind))) {
    throw new Error('Quyi loyihalar yangi turga mos kelmaydi. Avval ularning bog‘lanishini o‘zgartiring.')
  }
  return { kind, parentId }
}
