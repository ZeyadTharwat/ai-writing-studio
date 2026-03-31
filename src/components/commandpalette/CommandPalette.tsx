import { useState, useEffect, useRef, useMemo, useCallback, type KeyboardEvent } from 'react'
import { useStore, useActiveDoc } from '../../store'
import {
  buildCommandPaletteActions,
  filterPaletteActions,
  groupPaletteRows,
} from '../../helpers/commandPalette'
import type { PaletteRow } from '../../types'

function HighlightedLabel({ label, indices }: { label: string; indices: number[] }) {
  return (
    <>
      {label.split('').map((ch, i) => (
        <span
          key={i}
          className={
            indices.includes(i) ? 'font-semibold text-(--accent-light)' : undefined
          }
        >
          {ch}
        </span>
      ))}
    </>
  )
}

export default function CommandPalette() {
  const { state, dispatch } = useStore()
  const doc = useActiveDoc()
  const [query, setQuery] = useState('')
  const [selIdx, setSelIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  const actions = useMemo(() => buildCommandPaletteActions(dispatch, doc), [dispatch, doc])

  const filtered = useMemo(() => filterPaletteActions(actions, query), [actions, query])

  useEffect(() => {
    setSelIdx(0)
  }, [filtered.length, query])

  useEffect(() => {
    if (state.commandPaletteOpen) {
      setQuery('')
      setSelIdx(0)
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [state.commandPaletteOpen])

  const close = useCallback(() => dispatch({ type: 'SET_CMD_PALETTE', open: false }), [dispatch])

  const run = useCallback(
    (action: PaletteRow) => {
      action.run()
      close()
    },
    [close]
  )

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      close()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelIdx(i => Math.min(i + 1, filtered.length - 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelIdx(i => Math.max(i - 1, 0))
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      const row = filtered[selIdx]
      if (row) run(row)
    }
  }

  useEffect(() => {
    const el = listRef.current?.children[selIdx] as HTMLElement | undefined
    el?.scrollIntoView?.({ block: 'nearest' })
  }, [selIdx])

  if (!state.commandPaletteOpen) return null

  const groups = groupPaletteRows(filtered)

  return (
    <div
      onClick={close}
      className="fixed inset-0 z-1000 flex items-start justify-center bg-black/60 pt-[15vh] backdrop-blur-[5px]"
    >
      <div
        className="anim-slide flex max-h-[62vh] w-[560px] flex-col overflow-hidden rounded-xl border border-(--border-strong) bg-(--bg-elevated) shadow-(--shadow-lg)"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-label="Command palette"
        aria-modal="true"
      >
        <div className="flex items-center gap-2.5 border-b border-(--border-subtle) px-4 py-3">
          <span className="text-[15px] text-(--text-muted)">⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search…"
            aria-label="Command search"
            className="min-w-0 flex-1 border-none bg-transparent font-outfit text-[15px] text-(--text-primary) outline-none"
          />
          <button
            type="button"
            onClick={close}
            className="cursor-pointer rounded-md border border-(--border-default) bg-(--bg-surface) px-1.5 py-0.5 font-mono-editor text-[11px] text-(--text-muted)"
          >
            ESC
          </button>
        </div>

        <div ref={listRef} role="listbox" className="min-h-0 flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-7 text-center text-[13px] text-(--text-muted)">
              No matching commands
            </div>
          ) : (
            Object.entries(groups).map(([group, items]) => (
              <div key={group}>
                <div className="px-4 pb-1 pt-2 font-outfit text-[10px] font-semibold tracking-wider text-(--text-muted) uppercase">
                  {group}
                </div>
                {items.map(action => {
                  const isSelected = action._flat === selIdx
                  return (
                    <div
                      key={action.id}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => run(action)}
                      onMouseEnter={() => setSelIdx(action._flat)}
                      className="flex cursor-pointer items-center gap-3 border-l-2 px-4 py-2.5"
                      style={{
                        background: isSelected ? 'var(--accent-dim)' : 'transparent',
                        borderLeftColor: isSelected ? 'var(--accent)' : 'transparent',
                      }}
                    >
                      <span
                        className="w-[22px] shrink-0 text-center text-sm"
                        style={{
                          color: isSelected ? 'var(--accent-light)' : 'var(--text-muted)',
                        }}
                      >
                        {action.icon}
                      </span>
                      <span
                        className="min-w-0 flex-1 font-outfit text-[13px]"
                        style={{
                          color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                        }}
                      >
                        <HighlightedLabel label={action.label} indices={action.indices} />
                      </span>
                      {action.shortcut && (
                        <span className="shrink-0 rounded border border-(--border-subtle) bg-(--bg-surface) px-1.5 py-px font-mono-editor text-[10px] text-(--text-muted)">
                          {action.shortcut}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
