import { useCallback, useRef, useState, type KeyboardEvent } from 'react'
import { useStore } from '../../store'
import type { EditorHandle } from '../../types'
import TabBar from '../tabs/TabBar'
import CommandPalette from '../commandpalette/CommandPalette'
import Editor from '../editor/Editor'
import Preview from '../preview/Preview'
import SplitPane from '../preview/SplitPane'
import ShortcutsModal from '../sidebar/ShortcutsModal'
import WordFreqSidebar from '../sidebar/WordFreqSidebar'
import StatusBar from '../statusbar/StatusBar'
import Toolbar from '../toolbar/Toolbar'

export default function Studio() {
  const { state, dispatch } = useStore()
  const editorRef = useRef<EditorHandle | null>(null)
  const [editorScroll, setEditorScroll] = useState(0)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      const target = e.target
      const inInput =
        target instanceof Element && Boolean(target.closest('input, textarea'))

      if (mod && e.key === 'k') {
        e.preventDefault()
        dispatch({ type: 'SET_CMD_PALETTE', open: !state.commandPaletteOpen })
        return
      }
      if (mod && e.key === 't') {
        e.preventDefault()
        dispatch({ type: 'NEW_DOC' })
        return
      }
      if (mod && e.key === 'w') {
        e.preventDefault()
        dispatch({ type: 'CLOSE_DOC', id: state.activeDocId })
        return
      }
      if (mod && e.key === '\\') {
        e.preventDefault()
        dispatch({ type: 'TOGGLE_PREVIEW' })
        return
      }
      if (mod && e.key === 'ArrowRight') {
        e.preventDefault()
        const idx = state.docs.findIndex(d => d.id === state.activeDocId)
        const next = state.docs[(idx + 1) % state.docs.length]
        dispatch({ type: 'SWITCH_DOC', id: next.id })
        return
      }
      if (mod && e.key === 'ArrowLeft') {
        e.preventDefault()
        const idx = state.docs.findIndex(d => d.id === state.activeDocId)
        const prev = state.docs[(idx - 1 + state.docs.length) % state.docs.length]
        dispatch({ type: 'SWITCH_DOC', id: prev.id })
        return
      }
      if (e.key === '?' && !inInput && !mod) {
        e.preventDefault()
        dispatch({ type: 'SET_SHORTCUTS', open: true })
      }
    },
    [state, dispatch]
  )

  return (
    <div
      className="flex h-screen flex-col overflow-hidden bg-(--bg-base)"
      onKeyDown={handleKeyDown}
    >
      <TabBar />
      <Toolbar editorRef={editorRef} />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SplitPane
          left={<Editor ref={editorRef} onScroll={setEditorScroll} />}
          right={<Preview editorScrollTop={editorScroll} />}
        />
        <WordFreqSidebar />
      </div>

      <StatusBar />

      <CommandPalette />
      <ShortcutsModal />
    </div>
  )
}
