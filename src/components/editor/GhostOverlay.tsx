import { useRef, useEffect, useState } from 'react'
import type { CaretCoords, GhostOverlayProps } from '../../types'

export default function GhostOverlay({ content, cursorPosition, ghost, wordWrap }: GhostOverlayProps) {
  const mirrorRef = useRef<HTMLDivElement | null>(null)
  const [coords, setCoords] = useState<CaretCoords | null>(null)

  useEffect(() => {
    const mirror = mirrorRef.current
    if (!mirror) return
    const caret = mirror.querySelector('#ghost-caret')
    if (!caret) return
    const mRect = mirror.getBoundingClientRect()
    const cRect = caret.getBoundingClientRect()
    setCoords({ top: cRect.top - mRect.top, left: cRect.left - mRect.left })
  }, [content, cursorPosition])

  const before = content.slice(0, cursorPosition)
  const escaped = before
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>')

  const wrapClasses = wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'

  return (
    <>
      <div
        ref={mirrorRef}
        aria-hidden="true"
        dangerouslySetInnerHTML={{
          __html:
            escaped +
            '<span id="ghost-caret" style="display:inline-block;width:0;height:0"></span>',
        }}
        className={`pointer-events-none absolute inset-0 z-1 overflow-hidden px-8 py-6 font-mono-editor text-sm leading-[1.75] text-transparent ${wrapClasses}`}
      />

      {coords && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-3 animate-[ghostIn_0.12s_ease_forwards] whitespace-pre-wrap font-mono-editor text-sm italic leading-[1.75] text-(--text-ghost)"
          style={{
            top: coords.top + 24,
            left: coords.left + 32,
            maxWidth: `calc(100% - ${coords.left + 32}px)`,
          }}
        >
          {ghost}
        </div>
      )}
    </>
  )
}
