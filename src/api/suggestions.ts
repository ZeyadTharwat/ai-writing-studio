import { MOCK_SUGGESTIONS } from '../constants'
import { http } from './client'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string
const geminiModel = import.meta.env.VITE_GEMINI_MODEL
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:streamGenerateContent?key=${GEMINI_API_KEY}&alt=sse`

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms))
}

async function mockStream(
  _context: string,
  signal: AbortSignal | undefined,
  onToken: (partial: string) => void
): Promise<string> {
  const suggestions = [...MOCK_SUGGESTIONS]
  const pick = suggestions[Math.floor(Math.random() * suggestions.length)]
  const words = pick.split(' ')
  let acc = ''
  for (const word of words) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    await sleep(35 + Math.random() * 45)
    acc += (acc ? ' ' : '') + word
    onToken(acc)
  }
  return acc
}

type GeminiSsePayload = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
}

async function geminiStreamAxios(
  context: string,
  signal: AbortSignal | undefined,
  onToken: (partial: string) => void
): Promise<string> {
  const prompt = `Continue this text naturally with 1-2 sentences. Match tone exactly. Output only the continuation:\n\n${context}`
  let acc = ''
  let lineBuf = ''
  let processed = 0

  const applyLine = (line: string) => {
    if (!line.startsWith('data: ')) return
    try {
      const parsed = JSON.parse(line.slice(6)) as GeminiSsePayload
      const token = parsed.candidates?.[0]?.content?.parts?.[0]?.text || ''
      if (token) {
        acc += token
        onToken(acc)
      }
    } catch {
    }
  }

  await http.post<string>(
    GEMINI_URL,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 80, temperature: 0.7, topP: 0.9 },
    },
    {
      responseType: 'text',
      signal,
      onDownloadProgress(e) {
        const xhr = e.event?.target as XMLHttpRequest | undefined
        const text = xhr?.responseText
        if (!text) return
        const chunk = text.slice(processed)
        processed = text.length
        lineBuf += chunk
        while (true) {
          const nl = lineBuf.indexOf('\n')
          if (nl === -1) break
          const raw = lineBuf.slice(0, nl)
          lineBuf = lineBuf.slice(nl + 1)
          applyLine(raw.trimEnd())
        }
      },
    }
  )

  if (lineBuf.trim()) {
    for (const raw of lineBuf.split('\n')) applyLine(raw.trimEnd())
  }

  return acc
}

export async function fetchSuggestion(
  context: string,
  signal: AbortSignal | undefined,
  onToken: (partial: string) => void
): Promise<string> {
  if (!GEMINI_API_KEY.trim() || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    return mockStream(context, signal, onToken)
  }
  try {
    return await geminiStreamAxios(context, signal, onToken)
  } catch (e) {
    const err = e as { name?: string }
    if (err.name === 'AbortError') throw e
    return mockStream(context, signal, onToken)
  }
}
