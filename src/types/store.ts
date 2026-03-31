import type { Dispatch } from 'react'

export type Theme = 'dark' | 'light' | 'sepia'

export interface Doc {
  id: string
  title: string
  content: string
  savedContent: string
  cursorPosition: number
  scrollTop: number
  history: string[]
  historyIndex: number
}

export interface SuggestionStats {
  accepted: number
  dismissed: number
}

export interface AppState {
  docs: Doc[]
  activeDocId: string
  theme: Theme
  showPreview: boolean
  splitRatio: number
  showLineNumbers: boolean
  wordWrap: boolean
  wordFreqOpen: boolean
  commandPaletteOpen: boolean
  shortcutsOpen: boolean
  findOpen: boolean
  findQuery: string
  replaceQuery: string
  findMatchIndex: number
  suggestionStats: SuggestionStats
  lastSaved: number
}

export type Action =
  | { type: 'SET_CONTENT'; content: string }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'SET_CURSOR'; position: number }
  | { type: 'SET_SCROLL'; scrollTop: number }
  | { type: 'NEW_DOC' }
  | { type: 'CLOSE_DOC'; id: string }
  | { type: 'RENAME_DOC'; id: string; title: string }
  | { type: 'SWITCH_DOC'; id: string }
  | { type: 'REORDER_DOCS'; docs: Doc[] }
  | { type: 'MARK_SAVED'; id: string }
  | { type: 'SET_THEME'; theme: Theme }
  | { type: 'TOGGLE_PREVIEW' }
  | { type: 'SET_SPLIT_RATIO'; ratio: number }
  | { type: 'TOGGLE_LINE_NUMBERS' }
  | { type: 'TOGGLE_WORD_WRAP' }
  | { type: 'TOGGLE_WORD_FREQ' }
  | { type: 'SET_CMD_PALETTE'; open: boolean }
  | { type: 'SET_SHORTCUTS'; open: boolean }
  | { type: 'SET_FIND_OPEN'; open: boolean }
  | { type: 'SET_FIND_QUERY'; query: string }
  | { type: 'SET_REPLACE_QUERY'; query: string }
  | { type: 'SET_FIND_INDEX'; index: number }
  | { type: 'ACCEPT_SUGGESTION' }
  | { type: 'DISMISS_SUGGESTION' }

export type AppDispatch = Dispatch<Action>

export interface PersistedDoc {
  id: string
  title: string
  content?: string
}

export interface PersistedSnapshot {
  docs: PersistedDoc[]
  activeDocId: string
  theme: Theme
  showPreview: boolean
  splitRatio: number
  showLineNumbers: boolean
  wordWrap: boolean
  suggestionStats: SuggestionStats
}
