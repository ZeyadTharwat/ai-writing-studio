export type MarkdownFormat =
  | 'bold'
  | 'italic'
  | 'h1'
  | 'h2'
  | 'code'
  | 'blockquote'
  | 'link'

export interface TextRange {
  start: number
  end: number
}

export interface FormatResult {
  newText: string
  newStart: number
  newEnd: number
}

export interface WordFreqEntry {
  word: string
  count: number
}

export interface FuzzyMatchResult {
  match: boolean
  indices: number[]
}

export interface LineCol {
  line: number
  col: number
}
