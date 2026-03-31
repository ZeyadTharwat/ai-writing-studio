import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { WELCOME_CONTENT } from '../constants'
import type { Action, AppDispatch, AppState, Doc, PersistedSnapshot, Theme } from '../types/store'

// ============================================
// HELPERS
// ============================================
function createDoc(id: string, title = 'Untitled', content = ''): Doc {
  return {
    id,
    title,
    content,
    savedContent: content,
    cursorPosition: 0,
    scrollTop: 0,
    history: [content],
    historyIndex: 0,
  }
}

function isTheme(x: unknown): x is Theme {
  return x === 'dark' || x === 'light' || x === 'sepia'
}

function loadFromStorage(): AppState | null {
  try {
    const raw = localStorage.getItem('ws-v2-state')
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedSnapshot> & { docs?: unknown }
    if (!parsed.docs || !Array.isArray(parsed.docs) || typeof parsed.activeDocId !== 'string') {
      return null
    }
    const theme: Theme = isTheme(parsed.theme) ? parsed.theme : 'dark'
    return {
      docs: parsed.docs.map((d: { id: string; title: string; content?: string }) =>
        createDoc(d.id, d.title, d.content || '')
      ),
      activeDocId: parsed.activeDocId,
      theme,
      showPreview: Boolean(parsed.showPreview ?? true),
      splitRatio: typeof parsed.splitRatio === 'number' ? parsed.splitRatio : 50,
      showLineNumbers: Boolean(parsed.showLineNumbers ?? true),
      wordWrap: Boolean(parsed.wordWrap ?? true),
      wordFreqOpen: false,
      commandPaletteOpen: false,
      shortcutsOpen: false,
      findOpen: false,
      findQuery: '',
      replaceQuery: '',
      findMatchIndex: 0,
      suggestionStats: parsed.suggestionStats ?? { accepted: 0, dismissed: 0 },
      lastSaved: Date.now(),
    }
  } catch {
    return null
  }
}

// ============================================
// INITIAL STATE
// ============================================
const defaultDoc = createDoc('doc-1', 'Welcome', WELCOME_CONTENT)

const defaultState: AppState = {
  docs: [defaultDoc],
  activeDocId: 'doc-1',
  theme: 'dark',
  showPreview: true,
  splitRatio: 50,
  showLineNumbers: true,
  wordWrap: true,
  wordFreqOpen: false,
  commandPaletteOpen: false,
  shortcutsOpen: false,
  findOpen: false,
  findQuery: '',
  replaceQuery: '',
  findMatchIndex: 0,
  suggestionStats: { accepted: 0, dismissed: 0 },
  lastSaved: Date.now(),
}

function buildInitialState(): AppState {
  const loaded = loadFromStorage()
  return loaded || defaultState
}

// ============================================
// REDUCER
// ============================================
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_CONTENT': {
      const docs = state.docs.map(d => {
        if (d.id !== state.activeDocId) return d
        const history = d.history.slice(0, d.historyIndex + 1)
        const last = history[history.length - 1]
        const push = last !== action.content
        return {
          ...d,
          content: action.content,
          history: push ? [...history, action.content] : history,
          historyIndex: push ? history.length : d.historyIndex,
        }
      })
      return { ...state, docs }
    }

    case 'UNDO': {
      const docs = state.docs.map(d => {
        if (d.id !== state.activeDocId) return d
        const idx = Math.max(0, d.historyIndex - 1)
        return { ...d, historyIndex: idx, content: d.history[idx] }
      })
      return { ...state, docs }
    }

    case 'REDO': {
      const docs = state.docs.map(d => {
        if (d.id !== state.activeDocId) return d
        const idx = Math.min(d.history.length - 1, d.historyIndex + 1)
        return { ...d, historyIndex: idx, content: d.history[idx] }
      })
      return { ...state, docs }
    }

    case 'SET_CURSOR': {
      const docs = state.docs.map(d =>
        d.id === state.activeDocId ? { ...d, cursorPosition: action.position } : d
      )
      return { ...state, docs }
    }

    case 'SET_SCROLL': {
      const docs = state.docs.map(d =>
        d.id === state.activeDocId ? { ...d, scrollTop: action.scrollTop } : d
      )
      return { ...state, docs }
    }

    case 'NEW_DOC': {
      const id = `doc-${Date.now()}`
      return { ...state, docs: [...state.docs, createDoc(id, 'Untitled')], activeDocId: id }
    }

    case 'CLOSE_DOC': {
      if (state.docs.length === 1) return state
      const idx = state.docs.findIndex(d => d.id === action.id)
      const docs = state.docs.filter(d => d.id !== action.id)
      const activeDocId =
        action.id === state.activeDocId ? docs[Math.min(idx, docs.length - 1)].id : state.activeDocId
      return { ...state, docs, activeDocId }
    }

    case 'RENAME_DOC': {
      const docs = state.docs.map(d =>
        d.id === action.id ? { ...d, title: action.title } : d
      )
      return { ...state, docs }
    }

    case 'SWITCH_DOC':
      return { ...state, activeDocId: action.id }

    case 'REORDER_DOCS':
      return { ...state, docs: action.docs }

    case 'MARK_SAVED': {
      const docs = state.docs.map(d =>
        d.id === action.id ? { ...d, savedContent: d.content } : d
      )
      return { ...state, docs, lastSaved: Date.now() }
    }

    case 'SET_THEME':
      return { ...state, theme: action.theme }
    case 'TOGGLE_PREVIEW':
      return { ...state, showPreview: !state.showPreview }
    case 'SET_SPLIT_RATIO':
      return { ...state, splitRatio: action.ratio }
    case 'TOGGLE_LINE_NUMBERS':
      return { ...state, showLineNumbers: !state.showLineNumbers }
    case 'TOGGLE_WORD_WRAP':
      return { ...state, wordWrap: !state.wordWrap }
    case 'TOGGLE_WORD_FREQ':
      return { ...state, wordFreqOpen: !state.wordFreqOpen }

    case 'SET_CMD_PALETTE':
      return { ...state, commandPaletteOpen: action.open }
    case 'SET_SHORTCUTS':
      return { ...state, shortcutsOpen: action.open }
    case 'SET_FIND_OPEN':
      return { ...state, findOpen: action.open }
    case 'SET_FIND_QUERY':
      return { ...state, findQuery: action.query, findMatchIndex: 0 }
    case 'SET_REPLACE_QUERY':
      return { ...state, replaceQuery: action.query }
    case 'SET_FIND_INDEX':
      return { ...state, findMatchIndex: action.index }

    case 'ACCEPT_SUGGESTION':
      return {
        ...state,
        suggestionStats: {
          ...state.suggestionStats,
          accepted: state.suggestionStats.accepted + 1,
        },
      }
    case 'DISMISS_SUGGESTION':
      return {
        ...state,
        suggestionStats: {
          ...state.suggestionStats,
          dismissed: state.suggestionStats.dismissed + 1,
        },
      }

    default:
      return state
  }
}

// ============================================
// CONTEXT
// ============================================
const StoreContext = createContext<{ state: AppState; dispatch: AppDispatch } | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme)
  }, [state.theme])

  useEffect(() => {
    const persist = () => {
      const toSave: PersistedSnapshot = {
        docs: state.docs.map(d => ({ id: d.id, title: d.title, content: d.content })),
        activeDocId: state.activeDocId,
        theme: state.theme,
        showPreview: state.showPreview,
        splitRatio: state.splitRatio,
        showLineNumbers: state.showLineNumbers,
        wordWrap: state.wordWrap,
        suggestionStats: state.suggestionStats,
      }
      try {
        localStorage.setItem('ws-v2-state', JSON.stringify(toSave))
        state.docs.forEach(d => {
          if (d.content !== d.savedContent) dispatch({ type: 'MARK_SAVED', id: d.id })
        })
      } catch {
        /* quota / private mode */
      }
    }

    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(persist, { timeout: 2000 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(persist, 1000)
    return () => clearTimeout(id)
  }, [state.docs, state.theme, state.showPreview, state.splitRatio, state.showLineNumbers, state.wordWrap, state.suggestionStats, dispatch])

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>
}

export function useStore(): { state: AppState; dispatch: AppDispatch } {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

export function useActiveDoc(): Doc {
  const { state } = useStore()
  return state.docs.find(d => d.id === state.activeDocId) ?? state.docs[0]
}
