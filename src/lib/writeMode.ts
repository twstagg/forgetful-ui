// Write mode is a browser-local preference rather than a route parameter: it
// survives navigation without putting a destructive capability in a URL that
// someone might share. Absent means off.
const STORAGE_KEY = 'forgetful-ui.write-mode'
const CHANGE_EVENT = 'forgetful-ui:write-mode-change'

export function readWriteMode(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

export function setWriteMode(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // Private browsing or a blocked store leaves write mode off, which is the
    // safe default.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function subscribeWriteMode(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}
