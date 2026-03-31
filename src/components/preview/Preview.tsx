import { useRef, useEffect, useCallback, type UIEvent } from 'react'
import { useActiveDoc } from '../../store'
import { useMarkdown } from '../../hooks/useMarkdown'
import type { PreviewProps } from '../../types'

export default function Preview({ editorScrollTop, onScroll }: PreviewProps) {
  const doc = useActiveDoc()
  const html = useMarkdown(doc.content)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const syncingRef = useRef(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el || syncingRef.current) return

    const editorEl = document.querySelector<HTMLElement>('[aria-label="Document editor"]')
    if (!editorEl) return

    const edMax = editorEl.scrollHeight - editorEl.clientHeight
    if (edMax <= 0) return

    const ratio = editorScrollTop / edMax
    const previewMax = el.scrollHeight - el.clientHeight
    syncingRef.current = true
    el.scrollTop = ratio * previewMax
    requestAnimationFrame(() => {
      syncingRef.current = false
    })
  }, [editorScrollTop])

  const handleScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      if (syncingRef.current) return
      const t = e.currentTarget
      onScroll?.(t.scrollTop, t.scrollHeight - t.clientHeight)
    },
    [onScroll]
  )

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto border-l border-(--border-subtle) bg-(--bg-surface) px-10 py-8"
    >
      <article
        className="preview-body mx-auto max-w-[680px] text-(--text-primary)"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
