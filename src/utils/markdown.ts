import type {
  FuzzyMatchResult,
  FormatResult,
  LineCol,
  MarkdownFormat,
  TextRange,
  WordFreqEntry,
} from '../types/markdown'

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export function readingTime(text: string): number {
  return Math.max(1, Math.ceil(countWords(text) / 238))
}

export function getCursorLineCol(text: string, position: number): LineCol {
  const before = text.slice(0, position)
  const lines = before.split('\n')
  return { line: lines.length, col: lines[lines.length - 1].length + 1 }
}

export function timeSinceSave(timestamp: number): string {
  const diff = Date.now() - timestamp
  if (diff < 5000) return 'just now'
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return `${Math.floor(diff / 3600000)}h ago`
}

export function findMatches(text: string, query: string): TextRange[] {
  if (!query) return []
  const matches: TextRange[] = []
  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase()
  let idx = 0
  while ((idx = lowerText.indexOf(lowerQuery, idx)) !== -1) {
    matches.push({ start: idx, end: idx + query.length })
    idx += 1
  }
  return matches
}

export function applyFormat(
  textarea: HTMLTextAreaElement,
  format: MarkdownFormat
): FormatResult | null {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const sel = textarea.value.slice(start, end)
  const before = textarea.value.slice(0, start)
  const after = textarea.value.slice(end)

  let newText = textarea.value
  let ns = start
  let ne = end

  switch (format) {
    case 'bold': {
      const t = sel || 'bold text'
      newText = `${before}**${t}**${after}`
      ns = start + 2
      ne = end + 2
      break
    }
    case 'italic': {
      const t = sel || 'italic text'
      newText = `${before}_${t}_${after}`
      ns = start + 1
      ne = end + 1
      break
    }
    case 'h1': {
      const li = before.lastIndexOf('\n')
      const ls = li === -1 ? 0 : li + 1
      const lp = before.slice(ls)
      newText =
        before.slice(0, ls) +
        (lp.startsWith('# ') ? lp.slice(2) : `# ${lp}`) +
        sel +
        after
      ns = ne = newText.length - after.length
      break
    }
    case 'h2': {
      const li = before.lastIndexOf('\n')
      const ls = li === -1 ? 0 : li + 1
      const lp = before.slice(ls)
      newText =
        before.slice(0, ls) +
        (lp.startsWith('## ') ? lp.slice(3) : `## ${lp}`) +
        sel +
        after
      ns = ne = newText.length - after.length
      break
    }
    case 'code': {
      if (sel.includes('\n')) {
        newText = `${before}\`\`\`\n${sel}\n\`\`\`${after}`
        ns = start + 4
        ne = end + 4
      } else {
        const t = sel || 'code'
        newText = `${before}\`${t}\`${after}`
        ns = start + 1
        ne = end + 1
      }
      break
    }
    case 'blockquote': {
      const li = before.lastIndexOf('\n')
      const ls = li === -1 ? 0 : li + 1
      newText = before.slice(0, ls) + `> ${before.slice(ls)}${sel}${after}`
      ns = ne = newText.length - after.length
      break
    }
    case 'link': {
      const t = sel || 'link text'
      newText = `${before}[${t}](https://example.com)${after}`
      ns = start + 1
      ne = start + 1 + t.length
      break
    }
  }

  return { newText, newStart: ns, newEnd: ne }
}

export function getWordFrequency(text: string): WordFreqEntry[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do',
    'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'it', 'its', 'this',
    'that', 'these', 'those', 'i', 'you', 'he', 'she', 'we', 'they', 'not', 'no', 'so', 'if',
    'as', 'up', 'out', 'about', 'into', 'then', 'than', 'also',
  ])
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w))
  const freq: Record<string, number> = {}
  words.forEach(w => {
    freq[w] = (freq[w] || 0) + 1
  })
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({ word, count }))
}

export function fuzzyMatch(label: string, query: string): FuzzyMatchResult {
  if (!query) return { match: true, indices: [] }
  const s = label.toLowerCase()
  const q = query.toLowerCase()
  let si = 0
  let qi = 0
  const indices: number[] = []
  while (si < s.length && qi < q.length) {
    if (s[si] === q[qi]) {
      indices.push(si)
      qi++
    }
    si++
  }
  return { match: qi === q.length, indices }
}

export function exportFile(content: string, title: string, ext: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${(title || 'document').replace(/[/\\?%*:|"<>]/g, '-')}.${ext}`
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, 1000)
}
