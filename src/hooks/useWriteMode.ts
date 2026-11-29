import { useSyncExternalStore } from 'react'

// Write mode is a browser-local preference rather than a route parameter: it
// survives navigation without putting a destructive capability in a URL that
// someone might share. Absent means off.
//
// This module is the whole gate. Components ask it whether writes are allowed
// and turn it on or off through it; the storage key and the change event are
// private. A lock that has to outrank the browser preference, such as a
// server-side read-only setting, belongs here rather than in a component.
const STORAGE_KEY = 'forgetful-ui.write-mode'
const CHANGE_EVENT = 'forgetful-ui:write-mode-change'

function readWriteMode(): boolean {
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

function subscribeWriteMode(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

/** Whether the operator has explicitly enabled writes in this browser. */
export function useWriteMode(): boolean {
  return useSyncExternalStore(subscribeWriteMode, readWriteMode, () => false)
}
