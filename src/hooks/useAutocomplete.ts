import { useState, useRef, useCallback, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { fetchSuggestion } from '../api/suggestions'
import type { TypedAutocompleteResult, UseAutocompleteArgs } from '../types'

export function useAutocomplete({ content, cursorPosition, enabled = true }: UseAutocompleteArgs) {
  const [ghost, setGhost] = useState('')
  const ghostRef = useRef('')
  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { mutateAsync, reset, isPending } = useMutation({
    mutationFn: async ({
      context,
      signal,
      onToken,
    }: {
      context: string
      signal: AbortSignal
      onToken: (partial: string) => void
    }) => fetchSuggestion(context, signal, onToken),
  })

  const cancel = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = null
    abortRef.current?.abort()
    abortRef.current = null
    reset()
  }, [reset])

  const dismiss = useCallback(() => {
    cancel()
    setGhost('')
    ghostRef.current = ''
  }, [cancel])

  const triggerSuggestion = useCallback(() => {
    if (!enabled) return
    cancel()
    debounceRef.current = setTimeout(async () => {
      const ctx = content.slice(Math.max(0, cursorPosition - 200), cursorPosition)
      if (!ctx.trim() || ctx.length < 8) return

      const controller = new AbortController()
      abortRef.current = controller
      setGhost('')
      ghostRef.current = ''

      try {
        await mutateAsync({
          context: ctx,
          signal: controller.signal,
          onToken: partial => {
            if (!controller.signal.aborted) {
              setGhost(partial)
              ghostRef.current = partial
            }
          },
        })
      } catch (e) {
        const err = e as { name?: string }
        if (err.name !== 'AbortError') console.warn('AI error:', e)
      } finally {
        abortRef.current = null
      }
    }, 500)
  }, [enabled, content, cursorPosition, cancel, mutateAsync])

  const onTyped = useCallback(
    (char: string): TypedAutocompleteResult => {
      const current = ghostRef.current
      if (!current) {
        triggerSuggestion()
        return 'none'
      }

      if (current.startsWith(char)) {
        const trimmed = current.slice(char.length)
        setGhost(trimmed)
        ghostRef.current = trimmed
        cancel()
        return 'prefix-match'
      }

      setGhost('')
      ghostRef.current = ''
      cancel()
      triggerSuggestion()
      return 'dismiss'
    },
    [triggerSuggestion, cancel]
  )

  const accept = useCallback(() => {
    const text = ghostRef.current
    dismiss()
    return text
  }, [dismiss])

  useEffect(() => () => cancel(), [cancel])

  return {
    ghost,
    isLoading: isPending,
    triggerSuggestion,
    onTyped,
    accept,
    dismiss,
  }
}
