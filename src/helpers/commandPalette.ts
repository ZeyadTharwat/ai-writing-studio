import { fuzzyMatch, exportFile } from '../utils/markdown'
import type { AppDispatch, Doc } from '../types/store'
import type { PaletteAction, PaletteGroupedRow, PaletteRow } from '../types/ui'

export function buildCommandPaletteActions(dispatch: AppDispatch, doc: Doc): PaletteAction[] {
  return [
    {
      id: 'new',
      label: 'New Document',
      icon: '＋',
      shortcut: 'Ctrl+T',
      group: 'Documents',
      run: () => dispatch({ type: 'NEW_DOC' }),
    },
    {
      id: 'tprev',
      label: 'Toggle Preview',
      icon: '◫',
      shortcut: 'Ctrl+\\',
      group: 'View',
      run: () => dispatch({ type: 'TOGGLE_PREVIEW' }),
    },
    {
      id: 'tlines',
      label: 'Toggle Line Numbers',
      icon: '≡',
      group: 'View',
      run: () => dispatch({ type: 'TOGGLE_LINE_NUMBERS' }),
    },
    {
      id: 'twrap',
      label: 'Toggle Word Wrap',
      icon: '↩',
      group: 'View',
      run: () => dispatch({ type: 'TOGGLE_WORD_WRAP' }),
    },
    {
      id: 'wfreq',
      label: 'Toggle Word Frequency',
      icon: '▦',
      group: 'View',
      run: () => dispatch({ type: 'TOGGLE_WORD_FREQ' }),
    },
    {
      id: 'dark',
      label: 'Theme: Dark',
      icon: '◗',
      group: 'Themes',
      run: () => dispatch({ type: 'SET_THEME', theme: 'dark' }),
    },
    {
      id: 'light',
      label: 'Theme: Light',
      icon: '◖',
      group: 'Themes',
      run: () => dispatch({ type: 'SET_THEME', theme: 'light' }),
    },
    {
      id: 'sepia',
      label: 'Theme: Sepia',
      icon: '◎',
      group: 'Themes',
      run: () => dispatch({ type: 'SET_THEME', theme: 'sepia' }),
    },
    {
      id: 'find',
      label: 'Find & Replace',
      icon: '⌕',
      shortcut: 'Ctrl+F',
      group: 'Edit',
      run: () => dispatch({ type: 'SET_FIND_OPEN', open: true }),
    },
    {
      id: 'xmd',
      label: 'Export as Markdown (.md)',
      icon: '↓',
      group: 'Export',
      run: () => exportFile(doc.content, doc.title, 'md'),
    },
    {
      id: 'xtxt',
      label: 'Export as Plain Text (.txt)',
      icon: '↓',
      group: 'Export',
      run: () => exportFile(doc.content, doc.title, 'txt'),
    },
    {
      id: 'shortcuts',
      label: 'Keyboard Shortcuts',
      icon: '?',
      shortcut: '?',
      group: 'Help',
      run: () => dispatch({ type: 'SET_SHORTCUTS', open: true }),
    },
  ]
}

export function filterPaletteActions(actions: PaletteAction[], query: string): PaletteRow[] {
  if (!query.trim()) return actions.map(a => ({ ...a, indices: [] as number[] }))
  return actions.flatMap(a => {
    const { match, indices } = fuzzyMatch(a.label, query)
    return match ? [{ ...a, indices }] : []
  })
}

export function groupPaletteRows(filtered: PaletteRow[]): Record<string, PaletteGroupedRow[]> {
  const groups: Record<string, PaletteGroupedRow[]> = {}
  let flatIdx = 0
  filtered.forEach(a => {
    if (!groups[a.group]) groups[a.group] = []
    groups[a.group].push({ ...a, _flat: flatIdx++ })
  })
  return groups
}
