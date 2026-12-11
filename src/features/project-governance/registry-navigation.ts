export type NavigatorView = 'catalog' | 'list' | 'tree' | 'services' | 'integrations' | 'documents' | 'statistics'

export function navigatorView(value: unknown, internal: boolean): NavigatorView {
  if (value === 'list' || value === 'tree' || value === 'services' || value === 'statistics') return value
  if (internal && (value === 'integrations' || value === 'documents')) return value
  return 'catalog'
}

export function navigatorQuery(view: NavigatorView) {
  return view === 'catalog' ? undefined : view
}
