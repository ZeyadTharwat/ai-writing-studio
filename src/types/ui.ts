import type { CSSProperties, ReactNode, RefObject } from 'react'
import type { MarkdownFormat, TextRange } from './markdown'

export interface ShortcutItem {
  keys: string[]
  desc: string
}

export interface ShortcutGroup {
  group: string
  items: ShortcutItem[]
}

export type ToolbarEntry =
  | { sep: true }
  | { id: string; label: string; title: string; style: CSSProperties }

export type ToolbarTool = Extract<ToolbarEntry, { id: string }>

export interface ToolbarProps {
  editorRef: RefObject<EditorHandle | null>
}

export interface EditorHandle {
  applyFormat: (format: MarkdownFormat) => void
  focus: () => void
}

export interface EditorProps {
  onCursorChange?: (pos: number, content: string) => void
  onScroll?: (scrollTop: number) => void
}

export interface FindBarProps {
  query: string
  replaceQuery: string
  matches: TextRange[]
  matchIndex: number
  onQueryChange: (q: string) => void
  onReplaceChange: (q: string) => void
  onNext: () => void
  onPrev: () => void
  onReplace: () => void
  onReplaceAll: () => void
  onClose: () => void
}

export interface LineNumbersProps {
  content: string
  scrollTop: number
}

export interface CaretCoords {
  top: number
  left: number
}

export interface GhostOverlayProps {
  content: string
  cursorPosition: number
  ghost: string
  wordWrap: boolean
}

export interface PreviewProps {
  editorScrollTop: number
  onScroll?: (scrollTop: number, maxScroll: number) => void
}

export interface SplitPaneProps {
  left: ReactNode
  right: ReactNode
}

export interface PaletteAction {
  id: string
  label: string
  icon: string
  shortcut?: string
  group: string
  run: () => void
}

export type PaletteRow = PaletteAction & { indices: number[] }

export type PaletteGroupedRow = PaletteRow & { _flat: number }

export type TypedAutocompleteResult = 'prefix-match' | 'dismiss' | 'none'

export interface UseAutocompleteArgs {
  content: string
  cursorPosition: number
  enabled?: boolean
}
