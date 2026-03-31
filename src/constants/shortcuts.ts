import type { ShortcutGroup } from '../types/ui'

export const SHORTCUTS: ShortcutGroup[] = [
  {
    group: 'Editor',
    items: [
      { keys: ['Tab'], desc: 'Accept AI suggestion' },
      { keys: ['Esc'], desc: 'Dismiss suggestion / Close panel' },
      { keys: ['Ctrl', 'Z'], desc: 'Undo' },
      { keys: ['Ctrl', 'Shift', 'Z'], desc: 'Redo' },
      { keys: ['Ctrl', 'B'], desc: 'Bold' },
      { keys: ['Ctrl', 'I'], desc: 'Italic' },
      { keys: ['Ctrl', 'F'], desc: 'Find & Replace' },
    ],
  },
  {
    group: 'Documents',
    items: [
      { keys: ['Ctrl', 'T'], desc: 'New document' },
      { keys: ['Ctrl', 'W'], desc: 'Close document' },
      { keys: ['Ctrl', '→'], desc: 'Next tab' },
      { keys: ['Ctrl', '←'], desc: 'Previous tab' },
    ],
  },
  {
    group: 'App',
    items: [
      { keys: ['Ctrl', 'K'], desc: 'Command palette' },
      { keys: ['Ctrl', '\\'], desc: 'Toggle preview' },
      { keys: ['?'], desc: 'Show keyboard shortcuts' },
    ],
  },
]
