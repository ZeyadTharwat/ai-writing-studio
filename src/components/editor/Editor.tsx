import {
  useRef,
  useCallback,
  useEffect,
  useMemo,
  forwardRef,
  useImperativeHandle,
  type ChangeEvent,
  type KeyboardEvent,
  type SyntheticEvent,
  type UIEvent,
} from 'react'
import { useStore, useActiveDoc } from '../../store'
import { useAutocomplete } from '../../hooks/useAutocomplete'
import { applyFormat, findMatches } from '../../utils/markdown'
import type { EditorHandle, EditorProps, MarkdownFormat } from '../../types'
import GhostOverlay from './GhostOverlay'
import LineNumbers from './LineNumbers'
import FindBar from './FindBar'

const Editor = forwardRef<EditorHandle, EditorProps>(function Editor({ onCursorChange, onScroll }, ref) {
  const { state, dispatch } = useStore()
  const doc = useActiveDoc()
  const taRef = useRef<HTMLTextAreaElement | null>(null)
  const composingRef = useRef(false)

  const { ghost, isLoading, onTyped, accept, dismiss, triggerSuggestion } = useAutocomplete({
    content: doc.content,
    cursorPosition: doc.cursorPosition,
    enabled: true,
  })

  const matches = useMemo(
    () => (state.findOpen ? findMatches(doc.content, state.findQuery) : []),
    [doc.content, state.findQuery, state.findOpen]
  )

  const setContent = useCallback(
    (val: string) => {
      dispatch({ type: 'SET_CONTENT', content: val })
    },
    [dispatch]
  )

  const setCursor = useCallback(
    (pos: number) => {
      dispatch({ type: 'SET_CURSOR', position: pos })
      onCursorChange?.(pos, doc.content)
    },
    [dispatch, doc.content, onCursorChange]
  )

  const handleFormat = useCallback(
    (format: MarkdownFormat) => {
      const ta = taRef.current
      if (!ta) return
      const result = applyFormat(ta, format)
      if (!result) return
      setContent(result.newText)
      requestAnimationFrame(() => {
        if (!taRef.current) return
        taRef.current.selectionStart = result.newStart
        taRef.current.selectionEnd = result.newEnd
        taRef.current.focus()
      })
    },
    [setContent]
  )

  useImperativeHandle(
    ref,
    () => ({
      applyFormat: handleFormat,
      focus: () => taRef.current?.focus(),
    }),
    [handleFormat]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      const mod = e.ctrlKey || e.metaKey

      if (e.key === 'Tab') {
        e.preventDefault()
        if (ghost) {
          const before = doc.content.slice(0, doc.cursorPosition)
          const after = doc.content.slice(doc.cursorPosition)
          const newContent = before + ghost + after
          const newPos = doc.cursorPosition + ghost.length
          dispatch({ type: 'ACCEPT_SUGGESTION' })
          accept()
          setContent(newContent)
          requestAnimationFrame(() => {
            if (!taRef.current) return
            taRef.current.selectionStart = taRef.current.selectionEnd = newPos
            dispatch({ type: 'SET_CURSOR', position: newPos })
          })
        }
        return
      }

      if (e.key === 'Escape') {
        if (ghost) {
          e.preventDefault()
          dispatch({ type: 'DISMISS_SUGGESTION' })
          dismiss()
          return
        }
        if (state.findOpen) {
          dispatch({ type: 'SET_FIND_OPEN', open: false })
        }
        return
      }

      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        dispatch({ type: 'UNDO' })
        return
      }

      if (mod && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault()
        dispatch({ type: 'REDO' })
        return
      }

      if (mod && e.key === 'b') {
        e.preventDefault()
        handleFormat('bold')
        return
      }
      if (mod && e.key === 'i') {
        e.preventDefault()
        handleFormat('italic')
        return
      }

      if (mod && e.key === 'f') {
        e.preventDefault()
        dispatch({ type: 'SET_FIND_OPEN', open: true })
      }
    },
    [
      ghost,
      doc.content,
      doc.cursorPosition,
      state.findOpen,
      accept,
      dismiss,
      dispatch,
      setContent,
      handleFormat,
    ]
  )

  const handleInput = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      if (composingRef.current) return
      const ta = e.target
      const value = ta.value
      const pos = ta.selectionStart

      const prevLen = doc.content.length
      setContent(value)
      dispatch({ type: 'SET_CURSOR', position: pos })
      onCursorChange?.(pos, value)

      const delta = value.length - prevLen
      if (delta === 1) {
        onTyped(value[pos - 1] || '')
      } else {
        dismiss()
        triggerSuggestion()
      }
    },
    [doc.content, setContent, dispatch, onTyped, dismiss, triggerSuggestion, onCursorChange]
  )

  const handleSelect = useCallback(
    (e: SyntheticEvent<HTMLTextAreaElement>) => {
      setCursor(e.currentTarget.selectionStart)
    },
    [setCursor]
  )

  const handleScroll = useCallback(
    (e: UIEvent<HTMLTextAreaElement>) => {
      dispatch({ type: 'SET_SCROLL', scrollTop: e.currentTarget.scrollTop })
      onScroll?.(e.currentTarget.scrollTop)
    },
    [dispatch, onScroll]
  )

  useEffect(() => {
    const ta = taRef.current
    if (ta && doc.scrollTop !== undefined) ta.scrollTop = doc.scrollTop
  }, [doc.id, doc.scrollTop])

  useEffect(() => {
    const ta = taRef.current
    if (ta && ta.value !== doc.content) ta.value = doc.content
  }, [doc.content])

  const handleFindReplace = useCallback(() => {
    if (!matches.length) return
    const m = matches[state.findMatchIndex]
    setContent(doc.content.slice(0, m.start) + state.replaceQuery + doc.content.slice(m.end))
  }, [matches, state.findMatchIndex, state.replaceQuery, doc.content, setContent])

  const handleReplaceAll = useCallback(() => {
    if (!state.findQuery) return
    const re = new RegExp(state.findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    setContent(doc.content.replace(re, state.replaceQuery))
  }, [state.findQuery, state.replaceQuery, doc.content, setContent])

  const wrapClass = state.wordWrap
    ? 'whitespace-pre-wrap break-words overflow-x-hidden'
    : 'whitespace-pre overflow-x-auto'

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-(--bg-surface)">
      {state.findOpen && (
        <FindBar
          query={state.findQuery}
          replaceQuery={state.replaceQuery}
          matches={matches}
          matchIndex={state.findMatchIndex}
          onQueryChange={(q: any) => dispatch({ type: 'SET_FIND_QUERY', query: q })}
          onReplaceChange={(q: any) => dispatch({ type: 'SET_REPLACE_QUERY', query: q })}
          onNext={() =>
            dispatch({
              type: 'SET_FIND_INDEX',
              index: (state.findMatchIndex + 1) % Math.max(1, matches.length),
            })
          }
          onPrev={() =>
            dispatch({
              type: 'SET_FIND_INDEX',
              index: (state.findMatchIndex - 1 + matches.length) % Math.max(1, matches.length),
            })
          }
          onReplace={handleFindReplace}
          onReplaceAll={handleReplaceAll}
          onClose={() => dispatch({ type: 'SET_FIND_OPEN', open: false })}
        />
      )}

      <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
        {state.showLineNumbers && <LineNumbers content={doc.content} scrollTop={doc.scrollTop} />}

        <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <textarea
            ref={taRef}
            defaultValue={doc.content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onSelect={handleSelect}
            onScroll={handleScroll}
            onCompositionStart={() => {
              composingRef.current = true
            }}
            onCompositionEnd={() => {
              composingRef.current = false
            }}
            spellCheck
            aria-label="Document editor"
            aria-multiline="true"
            className={`absolute inset-0 z-2 h-full w-full resize-none overflow-y-auto border-none bg-transparent px-8 py-6 font-mono-editor text-sm leading-[1.75] text-(--text-primary) caret-(--accent) outline-none ${wrapClass}`}
          />

          {ghost && (
            <GhostOverlay
              content={doc.content}
              cursorPosition={doc.cursorPosition}
              ghost={ghost}
              wordWrap={state.wordWrap}
            />
          )}

          {isLoading && !ghost && (
            <div className="pointer-events-none absolute bottom-3 right-4 z-10 animate-[shimmer_1.4s_ease-in-out_infinite] font-mono-editor text-[11px] text-(--text-muted)">
              ✦ thinking…
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

export default Editor
