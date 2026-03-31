import { useMemo } from 'react'
import { useStore, useActiveDoc } from '../../store'
import { getWordFrequency } from '../../utils/markdown'

export default function WordFreqSidebar() {
  const { state, dispatch } = useStore()
  const doc = useActiveDoc()
  const freq = useMemo(() => getWordFrequency(doc.content), [doc.content])
  const max = freq[0]?.count || 1

  if (!state.wordFreqOpen) return null

  return (
    <div className="anim-fade flex w-[200px] shrink-0 flex-col overflow-hidden border-l border-(--border-subtle) bg-(--bg-surface)">
      <div className="flex shrink-0 items-center justify-between border-b border-(--border-subtle) px-3.5 py-2.5">
        <span className="font-outfit text-[10px] font-semibold tracking-wider text-(--text-muted) uppercase">
          Word Freq
        </span>
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_WORD_FREQ' })}
          aria-label="Close word frequency"
          className="cursor-pointer border-none bg-transparent text-sm text-(--text-muted) hover:text-(--text-primary)"
        >
          ×
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-1.5">
        {freq.length === 0 ? (
          <p className="m-0 px-3.5 py-5 text-xs text-(--text-muted)">
            Start writing to see word frequency.
          </p>
        ) : (
          freq.map(({ word, count }) => (
            <div key={word} className="px-3.5 py-1">
              <div className="mb-0.5 flex justify-between">
                <span className="font-mono-editor text-xs text-(--text-primary)">{word}</span>
                <span className="font-mono-editor text-[10px] text-(--text-muted)">{count}</span>
              </div>
              <div className="h-0.5 rounded-sm bg-(--bg-elevated)">
                <div
                  className="h-full rounded-sm bg-(--accent) opacity-[0.55] transition-[width] duration-300 ease-in-out"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
