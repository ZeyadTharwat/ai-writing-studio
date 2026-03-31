import { useRef, useCallback, useEffect, useState, type MouseEvent } from 'react'
import { useStore } from '../../store'
import type { SplitPaneProps } from '../../types'

export default function SplitPane({ left, right }: SplitPaneProps) {
  const { state, dispatch } = useStore()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const draggingRef = useRef(false)
  const [isDragging, setIsDragging] = useState(false)

  const handleMouseDown = useCallback((e: MouseEvent) => {
    e.preventDefault()
    draggingRef.current = true
    setIsDragging(true)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [])

  const handleMouseMove = useCallback(
    (e: globalThis.MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const ratio = ((e.clientX - rect.left) / rect.width) * 100
      dispatch({ type: 'SET_SPLIT_RATIO', ratio: Math.min(Math.max(ratio, 20), 80) })
    },
    [dispatch]
  )

  const handleMouseUp = useCallback(() => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setIsDragging(false)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  if (!state.showPreview) {
    return (
      <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">{left}</div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      <div
        className="flex min-h-0 min-w-0 flex-col overflow-hidden"
        style={{ width: `${state.splitRatio}%` }}
      >
        {left}
      </div>

      <div
        onMouseDown={handleMouseDown}
        role="separator"
        aria-label="Drag to resize panels"
        aria-orientation="vertical"
        className={`relative z-10 w-1 shrink-0 cursor-col-resize ${
          isDragging ? 'bg-(--accent)' : 'bg-(--border-subtle) hover:bg-(--accent)'
        }`}
      >
        <div className="absolute top-1/2 left-1/2 h-8 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-(--border-strong) opacity-50" />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">{right}</div>
    </div>
  )
}
