import { useRef, useEffect, type KeyboardEvent, type ReactNode } from 'react'
import type { FindBarProps } from '../../types'

const inputClass =
  'w-[190px] rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-editor text-[13px] text-[var(--text-primary)] outline-none'

export default function FindBar({
  query,
  replaceQuery,
  matches,
  matchIndex,
  onQueryChange,
  onReplaceChange,
  onNext,
  onPrev,
  onReplace,
  onReplaceAll,
  onClose,
}: FindBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) onPrev()
      else onNext()
    }
    if (e.key === 'Escape') onClose()
  }

  return (
    <div className="anim-fade flex shrink-0 flex-wrap items-center gap-2 border-b border-(--border-default) bg-(--bg-elevated) px-3.5 py-2">
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Find…"
          aria-label="Find text"
          className={inputClass}
        />
        <span className="min-w-[60px] font-mono-editor text-[11px] text-(--text-muted)">
          {matches.length > 0 ? `${matchIndex + 1} / ${matches.length}` : '0 results'}
        </span>
        <SmallBtn onClick={onPrev} title="Previous (Shift+Enter)">
          ↑
        </SmallBtn>
        <SmallBtn onClick={onNext} title="Next (Enter)">
          ↓
        </SmallBtn>
      </div>

      <div className="flex items-center gap-1.5">
        <input
          value={replaceQuery}
          onChange={e => onReplaceChange(e.target.value)}
          placeholder="Replace…"
          aria-label="Replace text"
          className={`${inputClass} w-40`}
        />
        <SmallBtn onClick={onReplace}>Replace</SmallBtn>
        <SmallBtn onClick={onReplaceAll}>All</SmallBtn>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close find bar"
        className="ml-auto cursor-pointer rounded border-none bg-transparent px-1.5 py-0 text-lg text-(--text-muted) hover:text-(--text-primary)"
      >
        ×
      </button>
    </div>
  )
}

function SmallBtn({ children, onClick, title }: { children: ReactNode; onClick: () => void; title?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="cursor-pointer rounded-md border border-(--border-default) bg-(--bg-hover) px-2.5 py-0.5 font-outfit text-xs text-(--text-secondary) hover:text-(--text-primary)"
    >
      {children}
    </button>
  )
}
