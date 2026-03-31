import { useState, type DragEvent, type MouseEvent } from 'react'
import { useStore } from '../../store'

export default function TabBar() {
  const { state, dispatch } = useStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null)
  const [dropIdx, setDropIdx] = useState<number | null>(null)

  const newDoc = () => dispatch({ type: 'NEW_DOC' })
  const switchDoc = (id: string) => dispatch({ type: 'SWITCH_DOC', id })

  const closeDoc = (e: MouseEvent, id: string) => {
    e.stopPropagation()
    dispatch({ type: 'CLOSE_DOC', id })
  }

  const startRename = (e: MouseEvent, doc: (typeof state.docs)[0]) => {
    e.stopPropagation()
    setEditingId(doc.id)
    setEditTitle(doc.title)
  }

  const commitRename = () => {
    if (editingId && editTitle.trim()) {
      dispatch({ type: 'RENAME_DOC', id: editingId, title: editTitle.trim() })
    }
    setEditingId(null)
  }

  const onDragStart = (e: DragEvent, idx: number) => {
    setDragFromIdx(idx)
    e.dataTransfer.effectAllowed = 'move'
  }
  const onDragOver = (e: DragEvent, idx: number) => {
    e.preventDefault()
    setDropIdx(idx)
  }
  const onDragEnd = () => {
    setDragFromIdx(null)
    setDropIdx(null)
  }
  const onDrop = (e: DragEvent, idx: number) => {
    e.preventDefault()
    if (dragFromIdx === null || dragFromIdx === idx) {
      onDragEnd()
      return
    }
    const docs = [...state.docs]
    const [moved] = docs.splice(dragFromIdx, 1)
    docs.splice(idx, 0, moved)
    dispatch({ type: 'REORDER_DOCS', docs })
    onDragEnd()
  }

  return (
    <div
      role="tablist"
      aria-label="Open documents"
      className="flex h-10 shrink-0 items-stretch overflow-x-auto overflow-y-hidden border-b border-(--border-subtle) bg-(--bg-base)"
    >
      {state.docs.map((doc, idx) => {
        const isActive = doc.id === state.activeDocId
        const isDirty = doc.content !== doc.savedContent
        const isDragOver = dropIdx === idx && dragFromIdx !== idx

        return (
          <div
            key={doc.id}
            role="tab"
            aria-selected={isActive}
            draggable
            className={`group flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-r border-(--border-subtle) px-3.5 text-[13px] select-none ${
              dragFromIdx === idx ? 'opacity-40' : ''
            } ${
              isActive
                ? 'border-b-2 border-(--accent) bg-(--bg-surface) text-(--text-primary)'
                : isDragOver
                  ? 'bg-(--bg-hover) text-(--text-secondary)'
                  : 'border-b-2 border-transparent text-(--text-secondary)'
            }`}
            onClick={() => switchDoc(doc.id)}
            onDragStart={e => onDragStart(e, idx)}
            onDragOver={e => onDragOver(e, idx)}
            onDrop={e => onDrop(e, idx)}
            onDragEnd={onDragEnd}
            onDragLeave={() => setDropIdx(null)}
          >
            {isDirty && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-(--accent)"
              />
            )}

            {editingId === doc.id ? (
              <input
                autoFocus
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onBlur={commitRename}
                onKeyDown={e => {
                  if (e.key === 'Enter') commitRename()
                  if (e.key === 'Escape') setEditingId(null)
                  e.stopPropagation()
                }}
                onClick={e => e.stopPropagation()}
                className="w-[120px] rounded border border-(--accent) bg-(--bg-elevated) px-1.5 py-px font-outfit text-[13px] text-(--text-primary) outline-none"
              />
            ) : (
              <span
                onDoubleClick={e => startRename(e, doc)}
                className="max-w-[140px] truncate"
              >
                {doc.title}
              </span>
            )}

            <button
              type="button"
              onClick={e => closeDoc(e, doc.id)}
              aria-label={`Close ${doc.title}`}
              className="cursor-pointer border-none bg-transparent px-0.5 text-[15px] leading-none text-(--text-muted) opacity-0 transition-none group-hover:opacity-100 group-focus-within:opacity-100 hover:text-(--text-primary) focus:opacity-100"
            >
              ×
            </button>
          </div>
        )
      })}

      <button
        type="button"
        onClick={newDoc}
        aria-label="New document (Ctrl+T)"
        title="New document (Ctrl+T)"
        className="flex shrink-0 cursor-pointer items-center border-none bg-transparent px-3.5 text-xl text-(--text-muted) hover:text-(--text-primary)"
      >
        +
      </button>

      <div className="ml-auto flex shrink-0 items-center px-4 font-dm-serif text-xs italic text-(--text-muted)">
        ✦ Writing Studio
      </div>
    </div>
  )
}
