import type { ToolbarEntry } from '../types/ui'

export const TOOLBAR_ITEMS: ToolbarEntry[] = [
  { id: 'bold', label: 'B', title: 'Bold (Ctrl+B)', style: { fontWeight: 700 } },
  { id: 'italic', label: 'I', title: 'Italic (Ctrl+I)', style: { fontStyle: 'italic' } },
  { sep: true },
  { id: 'h1', label: 'H1', title: 'Heading 1', style: { fontSize: 11 } },
  { id: 'h2', label: 'H2', title: 'Heading 2', style: { fontSize: 11 } },
  { sep: true },
  {
    id: 'code',
    label: '</>',
    title: 'Code',
    style: { fontFamily: 'JetBrains Mono, monospace', fontSize: 12 },
  },
  { id: 'blockquote', label: '❝', title: 'Blockquote', style: {} },
  { id: 'link', label: '⌘', title: 'Link', style: {} },
  { sep: true },
  { id: 'find', label: '⌕', title: 'Find & Replace (Ctrl+F)', style: {} },
  { sep: true },
  { id: 'preview', label: '◫', title: 'Toggle Preview (Ctrl+\\)', style: {} },
  { id: 'wordfreq', label: '▦', title: 'Word Frequency', style: {} },
  { sep: true },
  { id: 'export-md', label: '↓ md', title: 'Export Markdown', style: { fontSize: 11 } },
  { id: 'export-txt', label: '↓ txt', title: 'Export Text', style: { fontSize: 11 } },
]
