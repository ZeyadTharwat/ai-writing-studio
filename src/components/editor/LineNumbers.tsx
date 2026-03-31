import { useRef, useEffect } from 'react'
import type { LineNumbersProps } from '../../types'

export default function LineNumbers({ content, scrollTop }: LineNumbersProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const count = (content.match(/\n/g) || []).length + 1

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = scrollTop || 0
  }, [scrollTop])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="w-12 shrink-0 select-none overflow-y-hidden border-r border-(--border-subtle) bg-(--bg-base) py-6 text-right font-mono-editor text-xs leading-[1.75] text-(--text-muted)"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-[24.5px] pr-2.5">
          {i + 1}
        </div>
      ))}
    </div>
  )
}
