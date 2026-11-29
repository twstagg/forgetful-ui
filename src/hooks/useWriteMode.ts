import { useSyncExternalStore } from 'react'
import { readWriteMode, subscribeWriteMode } from '../lib/writeMode'

/** Whether the operator has explicitly enabled writes in this browser. */
export function useWriteMode(): boolean {
  return useSyncExternalStore(subscribeWriteMode, readWriteMode, () => false)
}
