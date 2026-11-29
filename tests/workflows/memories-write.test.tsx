import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../../src/App'
import {
  type FetchStub,
  installFetchStub,
  jsonResponse,
  pagedResponse,
  type RouteStub,
} from '../helpers/fetchStub'
import { memory, project } from '../helpers/synthetic'

const detail = memory(101, {
  title: 'Synthetic write target',
  content: 'Original content for the write test.',
  context: 'Original context.',
  keywords: ['alpha', 'beta'],
  tags: ['fixture'],
  importance: 6,
})

const connectionRoutes: RouteStub[] = [
  { match: '/health', handler: () => jsonResponse({ status: 'healthy' }) },
  {
    match: '/api/v1/auth/info',
    handler: () => jsonResponse({ authEnabled: false, authMode: 'disabled' }),
  },
  {
    match: '/api/v1/projects',
    handler: (request) => pagedResponse([project(7, 'Synthetic project')], request, 'projects'),
  },
  {
    match: '/api/v1/memories',
    handler: () => jsonResponse({ memories: [detail], total: 1, limit: 20, offset: 0 }),
  },
]

function routes(extra: RouteStub[] = []): RouteStub[] {
  return [
    ...connectionRoutes,
    ...extra,
    {
      match: '/api/v1/memories/101',
      handler: (request) => {
        if (request.method === 'GET') return jsonResponse(detail)
        return jsonResponse({ error: 'unexpected write in this test' }, 500)
      },
    },
  ]
}

function requestLines(fetcher: FetchStub): string[] {
  return fetcher.requests
    .map((request) => `${request.method} ${request.url.pathname}${request.url.search}`)
    .sort()
}

async function openDetail(fetcher: FetchStub): Promise<void> {
  window.history.replaceState(null, '', '/#/memories/101')
  render(<App />)
  expect(await screen.findByRole('heading', { name: detail.title })).toBeInTheDocument()
  expect(fetcher.requests.length).toBeGreaterThan(0)
}

describe('Write mode', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('stays read-only when the flag is off', async () => {
    const fetcher = installFetchStub(routes())
    await openDetail(fetcher)

    // Only reads went out, with exactly the calls the read-only screen makes.
    expect(requestLines(fetcher)).toEqual([
      'GET /api/v1/auth/info',
      'GET /api/v1/memories/101',
      'GET /api/v1/memories?limit=20&offset=0&sort_by=updated_at&sort_order=desc',
      'GET /api/v1/projects?limit=100&offset=0',
      'GET /health',
    ])

    // No write affordance and no banner while the flag is off.
    expect(screen.queryByRole('button', { name: 'Edit memory' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark obsolete' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Link memory ids')).not.toBeInTheDocument()
    expect(screen.queryByText(/Write mode is on/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Read-only' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('keeps the form state when the server rejects a save', async () => {
    const rejection = 'Write plugin rejected: memory is missing a source reference'
    const fetcher = installFetchStub(
      routes([
        {
          match: '/api/v1/memories/101',
          handler: (request) => {
            if (request.method === 'GET') return jsonResponse(detail)
            if (request.method === 'PUT') return jsonResponse({ error: rejection }, 400)
            return jsonResponse({ error: 'unexpected write in this test' }, 500)
          },
        },
      ]),
    )
    await openDetail(fetcher)

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Read-only' }))
    expect(screen.getByText(/Write mode is on/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Edit memory' }))

    const content = screen.getByLabelText('Content')
    await user.clear(content)
    await user.type(content, 'Edited prose that must survive a rejection.')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(rejection)
    expect(screen.getByLabelText('Content')).toHaveValue(
      'Edited prose that must survive a rejection.',
    )
    expect(screen.queryByText('Saved.')).not.toBeInTheDocument()

    const puts = fetcher.requests.filter((request) => request.method === 'PUT')
    expect(puts).toHaveLength(1)
    expect(puts[0]?.url.pathname).toBe('/api/v1/memories/101')
  })

  it('confirms an archive, says it cannot be undone here, and shows plugin warnings', async () => {
    const warning = 'Near-duplicate of memory #55; consider superseding it instead.'
    const fetcher = installFetchStub(
      routes([
        {
          match: '/api/v1/memories/101',
          handler: (request) => {
            if (request.method === 'GET') return jsonResponse(detail)
            if (request.method === 'DELETE') {
              return jsonResponse({ success: true, plugin_warnings: [warning] })
            }
            return jsonResponse({ error: 'unexpected write in this test' }, 500)
          },
        },
      ]),
    )
    await openDetail(fetcher)

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Read-only' }))
    await user.click(screen.getByRole('button', { name: 'Mark obsolete' }))

    const confirm = screen.getByRole('form', { name: 'Mark memory obsolete' })
    expect(within(confirm).getByText(/cannot undo it/)).toBeInTheDocument()
    expect(within(confirm).getByText(/no endpoint for restoring an obsolete memory/)).toBeVisible()
    expect(
      within(confirm).getByRole('button', { name: 'Mark obsolete permanently' }),
    ).toBeDisabled()

    await user.type(within(confirm).getByLabelText('Reason'), 'Replaced by a newer note')
    await user.click(within(confirm).getByRole('button', { name: 'Mark obsolete permanently' }))

    expect(await screen.findByText(warning)).toBeInTheDocument()
    const deletes = fetcher.requests.filter((request) => request.method === 'DELETE')
    expect(deletes).toHaveLength(1)
    expect(deletes[0]?.url.pathname).toBe('/api/v1/memories/101')
  })

  it('reviews a multi-link before sending it', async () => {
    const fetcher = installFetchStub(
      routes([
        {
          match: '/api/v1/memories/101/links',
          handler: () => jsonResponse({ linked_ids: [12, 34] }),
        },
      ]),
    )
    await openDetail(fetcher)

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Read-only' }))
    await user.type(screen.getByLabelText('Link memory ids'), '12, 34')
    await user.click(screen.getByRole('button', { name: 'Review' }))

    const review = screen.getByRole('region', { name: 'Review links' })
    expect(within(review).getByText('12, 34')).toBeInTheDocument()
    expect(within(review).getByRole('button', { name: 'Add 2 links' })).toBeInTheDocument()
    expect(fetcher.requests.some((request) => request.method === 'POST')).toBe(false)

    await user.click(within(review).getByRole('button', { name: 'Add 2 links' }))
    await waitFor(() => {
      expect(fetcher.requests.some((request) => request.method === 'POST')).toBe(true)
    })
  })
})
