import { useState, useEffect, useRef } from 'react'

let markedLib: typeof import('marked').marked | null = null

async function getMarked(): Promise<typeof import('marked').marked> {
  if (markedLib) return markedLib
  const mod = await import('marked')
  markedLib = mod.marked
  markedLib.setOptions({ breaks: true, gfm: true })
  return markedLib
}

export function useMarkdown(content: string): string {
  const [html, setHtml] = useState('')
  const latestRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      const id = ++latestRef.current
      try {
        const marked = await getMarked()
        const result = marked.parse(content) as string
        if (id === latestRef.current) setHtml(result)
      } catch {
        if (id === latestRef.current) setHtml(`<pre>${content}</pre>`)
      }
    }, 80)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [content])

  return html
}
