import { useEffect, Fragment } from 'react'
import { useStore } from '../../store'
import { SHORTCUTS } from '../../constants'

export default function ShortcutsModal() {
  const { state, dispatch } = useStore()

  useEffect(() => {
    if (!state.shortcutsOpen) return
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') dispatch({ type: 'SET_SHORTCUTS', open: false })
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [state.shortcutsOpen, dispatch])

  if (!state.shortcutsOpen) return null

  return (
    <div
      onClick={() => dispatch({ type: 'SET_SHORTCUTS', open: false })}
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/60 backdrop-blur-[5px]"
    >
      <div
        className="anim-slide flex max-h-[80vh] w-[520px] flex-col overflow-hidden rounded-xl border border-(--border-strong) bg-(--bg-elevated) shadow-(--shadow-lg)"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-label="Keyboard shortcuts"
        aria-modal="true"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-(--border-subtle) px-5 py-4">
          <h2 className="m-0 font-outfit text-[15px] font-semibold text-(--text-primary)">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_SHORTCUTS', open: false })}
            aria-label="Close shortcuts"
            className="cursor-pointer border-none bg-transparent px-1 py-0 text-lg text-(--text-muted) hover:text-(--text-primary)"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto py-2.5 pb-5">
          {SHORTCUTS.map(group => (
            <div key={group.group} className="mb-3">
              <div className="px-5 py-1.5 font-outfit text-[10px] font-bold tracking-wider text-(--text-muted) uppercase">
                {group.group}
              </div>
              {group.items.map(item => (
                <div
                  key={item.desc}
                  className="flex items-center justify-between gap-4 px-5 py-1.5"
                >
                  <span className="font-outfit text-[13px] text-(--text-secondary)">
                    {item.desc}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    {item.keys.map((key, i) => (
                      <Fragment key={`${item.desc}-${key}-${i}`}>
                        <kbd className="rounded-md border border-(--border-strong) bg-(--bg-surface) px-2 py-0.5 font-mono-editor text-[11px] text-(--text-primary) shadow-[0_1px_0_var(--border-strong)]">
                          {key}
                        </kbd>
                        {i < item.keys.length - 1 && (
                          <span className="text-[10px] text-(--text-muted)">+</span>
                        )}
                      </Fragment>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
