import type { ToolbarEntry } from '../types/ui'

export function isToolbarSep(t: ToolbarEntry): t is { sep: true } {
  return 'sep' in t && t.sep
}
