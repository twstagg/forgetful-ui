import type { ConnectionState } from '../hooks/useConnection'
import { useWriteMode } from '../hooks/useWriteMode'
import { setWriteMode } from '../lib/writeMode'
import { ConnectionBadge } from './ConnectionBadge'

interface TopbarProps {
  title: string
  subtitle: string
  connection: ConnectionState
}

export function Topbar({ title, subtitle, connection }: TopbarProps) {
  const writeMode = useWriteMode()
  return (
    <header
      className={`
        flex min-h-16 items-center justify-between gap-4 border-b border-line
        bg-panel/80 px-4 py-3 backdrop-blur-sm sm:px-6
      `}
    >
      <div className="min-w-0">
        <h1 className="truncate text-[19px] font-semibold tracking-[-0.015em] text-ink">{title}</h1>
        <p className="truncate text-[11px] text-muted">{subtitle}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          className={`chip ${writeMode ? 'bg-copper-soft text-copper' : 'bg-canvas text-muted'}`}
          aria-pressed={writeMode}
          onClick={() => setWriteMode(!writeMode)}
          title="Writes are off unless explicitly enabled"
        >
          {writeMode ? 'Write mode on' : 'Read-only'}
        </button>
        <ConnectionBadge state={connection} />
      </div>
    </header>
  )
}
