import { clearGraphDataCaches } from '../src/screens/graph/data'
import { resetCompactSupportProbe } from '../src/screens/graph/load'
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

beforeEach(() => {
  clearGraphDataCaches()
  resetCompactSupportProbe()
  if (typeof window !== 'undefined') window.localStorage.removeItem('forgetful-ui.graph-prefs')
  if (typeof window !== 'undefined') window.history.replaceState(null, '', '/#/memories')
})

afterEach(() => {
  if (typeof window !== 'undefined') {
    cleanup()
    window.history.replaceState(null, '', '/')
  }
})
