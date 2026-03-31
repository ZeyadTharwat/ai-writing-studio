import { useMemo, useEffect, useState, type ReactNode } from 'react'
import { useStore, useActiveDoc } from '../../store'
import { countWords, readingTime, getCursorLineCol, timeSinceSave } from '../../utils/markdown'
import { THEME_ICONS } from '../../constants'

export default function StatusBar() {
  const { state } = useStore()
  const doc = useActiveDoc()
  const [savedLabel, setSavedLabel] = useState('just now')

  const { line, col } = useMemo(
    () => getCursorLineCol(doc.content, doc.cursorPosition),
    [doc.content, doc.cursorPosition]
  )
  const words = useMemo(() => countWords(doc.content), [doc.content])
  const mins = useMemo(() => readingTime(doc.content), [doc.content])

  const { accepted, dismissed } = state.suggestionStats
  const total = accepted + dismissed
  const aiRate = total > 0 ? `${Math.round((accepted / total) * 100)}%` : '—'

  useEffect(() => {
    const tick = () => setSavedLabel(timeSinceSave(state.lastSaved))
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [state.lastSaved])

  return (
    <div
      role="status"
      aria-label="Document status"
      className="flex h-7 shrink-0 items-center overflow-hidden border-t border-(--border-subtle) bg-(--bg-base) font-mono-editor text-[11px] text-(--text-muted)"
    >
      <StatItem label="Ln" value={line} />
      <Sep />
      <StatItem label="Col" value={col} />
      <Sep />
      <StatItem label="Words" value={words.toLocaleString()} />
      <Sep />
      <StatItem label="~" value={`${mins} min read`} />
      <Sep />
      <StatItem label="AI" value={aiRate} title={`${accepted} accepted · ${dismissed} dismissed`} />
      <Sep />
      <StatItem label="Saved" value={savedLabel} />

      <div className="min-w-0 flex-1" />

      <div className="flex items-center gap-2.5 px-3.5">
        <span className="text-[10px]">
          {THEME_ICONS[state.theme]} {state.theme}
        </span>
        <Kbd title="Command Palette">⌘K</Kbd>
        <Kbd title="Keyboard Shortcuts">?</Kbd>
      </div>
    </div>
  )
}

function StatItem({ label, value, title }: { label: string; value: ReactNode; title?: string }) {
  return (
    <div title={title} className="flex gap-1.5 whitespace-nowrap px-2.5">
      <span className="opacity-[0.55]">{label}</span>
      <span className="text-(--text-secondary)">{value}</span>
    </div>
  )
}

function Sep() {
  return <div className="h-3 w-px shrink-0 bg-(--border-subtle)" />
}

function Kbd({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <span
      title={title}
      className="rounded border border-(--border-default) bg-(--bg-elevated) px-1 py-px text-[10px] text-(--text-muted)"
    >
      {children}
    </span>
  )
}
