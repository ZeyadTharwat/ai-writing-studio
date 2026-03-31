import { useStore, useActiveDoc } from '../../store'
import { exportFile } from '../../utils/markdown'
import { TOOLBAR_ITEMS } from '../../constants'
import { isToolbarSep } from '../../helpers/toolbar'
import type { ToolbarProps, ToolbarTool } from '../../types'

export default function Toolbar({ editorRef }: ToolbarProps) {
  const { dispatch } = useStore()
  const doc = useActiveDoc()

  const handleClick = (id: string) => {
    switch (id) {
      case 'bold':
      case 'italic':
      case 'h1':
      case 'h2':
      case 'code':
      case 'blockquote':
      case 'link':
        editorRef.current?.applyFormat(id)
        break
      case 'find':
        dispatch({ type: 'SET_FIND_OPEN', open: true })
        break
      case 'preview':
        dispatch({ type: 'TOGGLE_PREVIEW' })
        break
      case 'wordfreq':
        dispatch({ type: 'TOGGLE_WORD_FREQ' })
        break
      case 'export-md':
        exportFile(doc.content, doc.title, 'md')
        break
      case 'export-txt':
        exportFile(doc.content, doc.title, 'txt')
        break
    }
  }

  return (
    <div
      role="toolbar"
      aria-label="Formatting toolbar"
      className="flex shrink-0 items-center gap-0.5 border-b border-(--border-subtle) bg-(--bg-surface) px-3 py-1.5"
    >
      {TOOLBAR_ITEMS.map((t, i) => {
        if (isToolbarSep(t)) {
          return (
            <div
              key={i}
              className="mx-1 h-3.5 w-px shrink-0 bg-(--border-subtle)"
            />
          )
        }
        const tool: ToolbarTool = t
        return <ToolBtn key={tool.id} tool={tool} onClick={() => handleClick(tool.id)} />
      })}
    </div>
  )
}

function ToolBtn({ tool, onClick }: { tool: ToolbarTool; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={tool.title}
      aria-label={tool.title}
      style={tool.style}
      className="flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border-none bg-transparent px-2 py-1 font-outfit text-[13px] text-(--text-secondary) hover:bg-(--bg-hover) hover:text-(--text-primary)"
    >
      {tool.label}
    </button>
  )
}
