import { useWriteMode } from '../hooks/useWriteMode'
import { setWriteMode } from '../lib/writeMode'
import { AlertIcon } from './Icons'

/** Reminder shown for as long as write mode is on. */
export function WriteModeBanner() {
  const writeMode = useWriteMode()
  if (!writeMode) return null

  return (
    <div className="notice-warn" role="status" data-write-mode="on">
      <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <p className="flex-1">
        Write mode is on. Saving changes alters the connected knowledge base, and archiving a memory
        cannot be undone here.
      </p>
      <button type="button" className="btn-compact" onClick={() => setWriteMode(false)}>
        Turn off
      </button>
    </div>
  )
}
