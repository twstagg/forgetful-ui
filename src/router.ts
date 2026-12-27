import { useSyncExternalStore } from 'react'
import { type EntityTypeName, type GraphNodeType, parseEntityTypeName } from './api/types'
import { type EdgeGroupId, normalizeHiddenEdgeGroups } from './lib/graphEdges'
import {
  CORE_GRAPH_NODE_TYPES,
  normalizeGraphNodeTypes,
  normalizeHiddenGraphNodeTypes,
  parseGraphNodeId,
} from './lib/graphStyle'

export type MemorySortBy = 'updated_at' | 'importance' | 'title' | 'project_name'
export type MemorySortOrder = 'asc' | 'desc'
export type MemorySearchMode = 'substring' | 'semantic'

const DEFAULT_MEMORY_SORT_BY: MemorySortBy = 'updated_at'
const DEFAULT_MEMORY_SORT_ORDER: MemorySortOrder = 'desc'

export type GraphObsoleteFilter = 'all' | 'only'

export interface MemoryQuery {
  sortBy: MemorySortBy
  sortOrder: MemorySortOrder
  importanceMin: number | null
  importanceMax: number | null
  q: string | null
  mode: MemorySearchMode
  updatedFrom: string | null
  updatedTo: string | null
  /** Memory list obsolete filter; null is the default (not obsolete). Applies to the memory browser list only, never the graph. */
  obsolete: GraphObsoleteFilter | null
}

export interface MemoryRoute extends MemoryQuery {
  kind: 'memories'
  memoryId: number | null
  page: number
  projectId: number | null
}

export interface GraphFocus {
  type: GraphNodeType
  id: number
}

export interface GraphRoute extends MemoryQuery {
  kind: 'graph'
  focus: GraphFocus | null
  depth: number
  page: number
  projectId: number | null
  nodeTypes: GraphNodeType[]
  hiddenNodeTypes: GraphNodeType[]
  hiddenEdgeGroups: EdgeGroupId[]
  crossPageEdges: boolean
  /**
   * Surface model: `browser` opens that collection's browser in the
   * left surface; `browserId` opens that record's detail in front of
   * it (the browser stays open behind the detail when both are
   * present). Opening a detail adds `browserId`, closing it removes
   * the parameter, and every surface change pushes a history entry,
   * so Back steps detail to browser to overview and Forward retraces.
   * `browserIdRaw` keeps the parameter exactly as addressed so a
   * typed id aimed at the wrong collection can be named in the
   * mismatch message instead of being silently dropped.
   */
  browser: string | null
  browserId: number | null
  browserIdRaw: string | null
  /** Legacy plan anchor for a task addressed inside another plan (internal, not serialized). */
  planAnchorId: number | null
  /**
   * Surface grammar (the whole contract, also in
   * docs/graph-url-parameters.md): `browser` = left browser open at
   * that collection; `browserId` = detail open in front of it;
   * `board` = task board open on the canvas for that plan;
   * `inview` = in-view panel ('1' open, '0' closed, absent = the
   * persisted default, open); `stream` = activity stream panel
   * ('1' open, '0' closed, absent = the persisted default, closed);
   * `node`+`depth` = focussed neighbourhood. Every surface change
   * pushes a history entry, so Back/Forward restore surfaces too.
   */
  boardPlanId: number | null
  /** Task-board display: `eclipse` covers the canvas (default), `stacked` sits under it. */
  boardMode: 'eclipse' | 'stacked'
  inViewParam: boolean | null
  streamParam: boolean | null
  liveParam: boolean | null
  /** Hosted-panel filter state for the non-memory collections. */
  projectStatus: string | null
  projectRepo: string | null
  documentType: string | null
  language: string | null
  mimeType: string | null
  entityType: EntityTypeName | null
  planStatus: string | null
  planView: PlansView
  /** Activity stream panel: opened by the timeline address translation. */
  streamOpen: boolean
  streamEntity: string | null
  streamAction: string | null
  streamPage: number
}

export interface DashboardRoute {
  kind: 'dashboard'
}

export interface SearchRoute {
  kind: 'search'
  q: string | null
}

export interface ProjectsRoute {
  page: number
  kind: 'projects'
  projectId: number | null
  status: string | null
  repoName: string | null
}

export type PlansView = 'board' | 'deps'

export interface PlansRoute {
  page: number
  kind: 'plans'
  planId: number | null
  taskId: number | null
  projectId: number | null
  status: string | null
  view: PlansView
}

export interface DocumentsRoute {
  page: number
  kind: 'documents'
  documentId: number | null
  projectId: number | null
  documentType: string | null
}

export interface CodeRoute {
  page: number
  kind: 'code'
  artifactId: number | null
  projectId: number | null
  language: string | null
}

export interface FilesRoute {
  page: number
  kind: 'files'
  fileId: number | null
  projectId: number | null
  mimeType: string | null
}

export interface SkillsRoute {
  page: number
  kind: 'skills'
  skillId: number | null
  projectId: number | null
  importanceMin: number | null
}

export interface EntitiesRoute {
  kind: 'entities'
  entityId: number | null
  page: number
  entityType: EntityTypeName | null
  q: string | null
}

export interface SessionsRoute {
  kind: 'sessions'
  sessionId: number | null
  page: number
}

export interface TimelineRoute {
  kind: 'timeline'
  page: number
  entityType: string | null
  action: string | null
}

export interface UnknownRoute {
  kind: 'unknown'
}

export type AppRoute =
  | MemoryRoute
  | GraphRoute
  | DashboardRoute
  | SearchRoute
  | ProjectsRoute
  | PlansRoute
  | DocumentsRoute
  | CodeRoute
  | FilesRoute
  | SkillsRoute
  | EntitiesRoute
  | SessionsRoute
  | TimelineRoute
  | UnknownRoute

function positiveInt(value: string | null, fallback: number): number {
  if (value === null) return fallback
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function optionalPositiveInt(value: string | null): number | null {
  if (value === null) return null
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

/**
 * Numeric id for a browserId parameter, typed (`plan_55`) or bare
 * (`55`): direct selections write the typed form for the
 * plan/task pair ( whose numeric ids collide across collections),
 * and consumers of the numeric id keep working either way.
 */
function browserIdNumber(value: string | null): number | null {
  if (value === null) return null
  const parsed = optionalPositiveInt(value)
  if (parsed !== null) return parsed
  const typed = /^([a-z_]+)_(\d+)$/.exec(value)
  return typed ? optionalPositiveInt(typed[2] ?? null) : null
}

function paramsOf(query: string): URLSearchParams {
  return new URLSearchParams(query)
}

function textParam(params: URLSearchParams, key: string): string | null {
  const value = params.get(key)?.trim()
  return value ? value : null
}

function memorySortFromUrl(value: string | null): MemorySortBy {
  if (value === 'importance') return 'importance'
  if (value === 'title') return 'title'
  if (value === 'project') return 'project_name'
  return DEFAULT_MEMORY_SORT_BY
}

function memorySortToUrl(sortBy: MemorySortBy): string | null {
  if (sortBy === DEFAULT_MEMORY_SORT_BY) return null
  if (sortBy === 'project_name') return 'project'
  return sortBy
}

function optionalImportance(value: string | null): number | null {
  const parsed = optionalPositiveInt(value)
  return parsed !== null && parsed >= 1 && parsed <= 10 ? parsed : null
}

function optionalIsoDateTime(value: string | null): string | null {
  if (value === null || value === '') return null
  const trimmed = value.trim()
  if (trimmed === '') return null
  if (!/(?:[zZ]|[+-]\d{2}:\d{2})$/.test(trimmed)) return null
  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return null
  return trimmed
}

function applyMemoryQuery(params: URLSearchParams, route: MemoryQuery): void {
  route.sortBy = memorySortFromUrl(params.get('sort'))
  route.sortOrder = params.get('order') === 'asc' ? 'asc' : DEFAULT_MEMORY_SORT_ORDER
  route.importanceMin = optionalImportance(params.get('importance'))
  route.importanceMax = optionalImportance(params.get('max'))
  if (
    route.importanceMin !== null &&
    route.importanceMax !== null &&
    route.importanceMin > route.importanceMax
  ) {
    route.importanceMax = null
  }
  const q = params.get('q')
  route.q = q === null || q === '' ? null : q
  route.obsolete =
    params.get('obsolete') === 'all' ? 'all' : params.get('obsolete') === 'only' ? 'only' : null
  route.updatedFrom = optionalIsoDateTime(params.get('from'))
  route.updatedTo = optionalIsoDateTime(params.get('to'))
  if (
    route.updatedFrom !== null &&
    route.updatedTo !== null &&
    new Date(route.updatedFrom).getTime() > new Date(route.updatedTo).getTime()
  ) {
    route.updatedTo = null
  }
  // Semantic search needs a query, and the search request applies no
  // substring-only filter: project, importance, and date bounds each leave
  // semantic mode rather than being displayed and silently ignored (for
  // example when arriving from the graph with a project filter).
  const hasSubstringOnlyFilter =
    optionalPositiveInt(params.get('project')) !== null ||
    route.importanceMin !== null ||
    route.importanceMax !== null ||
    route.updatedFrom !== null ||
    route.updatedTo !== null ||
    route.obsolete !== null
  route.mode =
    params.get('mode') === 'semantic' && route.q !== null && !hasSubstringOnlyFilter
      ? 'semantic'
      : 'substring'
}

function memoryListQueryValues(
  params: Partial<MemoryQuery> & { page?: number; projectId?: number | null },
): Record<string, string | number | null> {
  const sortBy = params.sortBy ?? DEFAULT_MEMORY_SORT_BY
  const sortOrder = params.sortOrder ?? DEFAULT_MEMORY_SORT_ORDER
  const page = params.page ?? 1
  return {
    page: page > 1 ? page : null,
    sort: memorySortToUrl(sortBy),
    order: sortOrder === 'asc' ? 'asc' : null,
    project: params.projectId ?? null,
    importance: params.importanceMin ?? null,
    max: params.importanceMax ?? null,
    q: params.q ?? null,
    mode: params.mode === 'semantic' ? 'semantic' : null,
    from: params.updatedFrom ?? null,
    to: params.updatedTo ?? null,
    obsolete: params.obsolete ?? null,
  }
}

// `node=<type>_<id>` is the canonical form, matching the server's node_id. Links
// written before the graph could focus any type used `memory=<id>`, so that
// still parses.
function graphFocusFromParams(params: URLSearchParams): GraphFocus | null {
  const node = params.get('node')
  if (node !== null && node !== '') return parseGraphNodeId(node)
  const memoryId = optionalPositiveInt(params.get('memory'))
  return memoryId === null ? null : { type: 'memory', id: memoryId }
}

function parseQuery(query: string, route: MemoryRoute | GraphRoute): void {
  const params = new URLSearchParams(query)
  route.page = positiveInt(params.get('page'), 1)
  route.projectId = optionalPositiveInt(params.get('project'))
  applyMemoryQuery(params, route)
  if (route.kind === 'graph') {
    const depth = positiveInt(params.get('depth'), 1)
    route.depth = Math.min(depth, 3)
  }
}

function graphRouteFromParams(params: URLSearchParams, query: string): GraphRoute {
  const route: GraphRoute = {
    kind: 'graph',
    focus: graphFocusFromParams(params),
    depth: 1,
    page: 1,
    projectId: null,
    nodeTypes: normalizeGraphNodeTypes((params.get('types') ?? '').split(',').filter(Boolean)),
    hiddenNodeTypes: normalizeHiddenGraphNodeTypes(
      (params.get('hide') ?? '').split(',').filter(Boolean),
    ),
    hiddenEdgeGroups: normalizeHiddenEdgeGroups(
      (params.get('hideEdges') ?? '').split(',').filter(Boolean),
    ),
    budget: graphNodeBudgetFromParam(params.get('budget')),
    invalidBudgetParam: invalidGraphBudgetParam(params.get('budget')),
    browser: graphBrowserFromParam(params.get('browser')),
    browserId: browserIdNumber(params.get('browserId')),
    browserIdRaw: params.get('browserId'),
    planAnchorId: optionalPositiveInt(params.get('planAnchor')),
    projectStatus: textParam(params, 'projectStatus'),
    projectRepo: textParam(params, 'projectRepo'),
    documentType: textParam(params, 'documentType'),
    language: textParam(params, 'language'),
    mimeType: textParam(params, 'mime'),
    entityType: parseEntityTypeName(textParam(params, 'entityType')),
    planStatus: textParam(params, 'planStatus'),
    planView: params.get('planView') === 'deps' ? 'deps' : 'board',
    streamOpen: params.get('stream') === '1',
    boardPlanId: optionalPositiveInt(params.get('board')),
    boardMode: params.get('boardMode') === 'stacked' ? 'stacked' : 'eclipse',
    inViewParam: params.get('inview') === '1' ? true : params.get('inview') === '0' ? false : null,
    streamParam: params.get('stream') === '1' ? true : params.get('stream') === '0' ? false : null,
    liveParam: params.get('live') === '0' ? false : params.get('live') === '1' ? true : null,
    streamEntity: textParam(params, 'streamEntity'),
    streamAction: textParam(params, 'streamAction'),
    streamPage: positiveInt(params.get('streamPage'), 1),
    // Cross-page memory links are on unless the shared link turned them
    // off: the overview requested them before the toggle existed.
    crossPageEdges: params.get('cross') !== '0',
    sortBy: DEFAULT_MEMORY_SORT_BY,
    sortOrder: DEFAULT_MEMORY_SORT_ORDER,
    importanceMin: null,
    importanceMax: null,
    q: null,
    mode: 'substring',
    updatedFrom: null,
    updatedTo: null,
    obsolete: null,
  }
  parseQuery(query, route)
  return route
}

export function parseRoute(hash: string): AppRoute {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (raw === '' || raw === '/') {
    return {
      kind: 'memories',
      memoryId: null,
      page: 1,
      projectId: null,
      sortBy: DEFAULT_MEMORY_SORT_BY,
      sortOrder: DEFAULT_MEMORY_SORT_ORDER,
      importanceMin: null,
      importanceMax: null,
      q: null,
      mode: 'substring',
      updatedFrom: null,
      updatedTo: null,
    }
  }

  const [rawPath = '', query = ''] = raw.split('?', 2)
  const segments = rawPath.split('/').filter(Boolean)
  const first = segments[0]

  if (first === 'memories' && segments.length <= 2) {
    const route: MemoryRoute = {
      kind: 'memories',
      memoryId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      page: 1,
      projectId: null,
      sortBy: DEFAULT_MEMORY_SORT_BY,
      sortOrder: DEFAULT_MEMORY_SORT_ORDER,
      importanceMin: null,
      importanceMax: null,
      q: null,
      mode: 'substring',
      updatedFrom: null,
      updatedTo: null,
    }
    parseQuery(query, route)
    return route
  }

  if (first === 'graph' && segments.length === 1) {
    const params = new URLSearchParams(query)
    const route: GraphRoute = {
      kind: 'graph',
      focus: graphFocusFromParams(params),
      depth: 1,
      page: 1,
      projectId: null,
      nodeTypes: normalizeGraphNodeTypes((params.get('types') ?? '').split(',').filter(Boolean)),
      hiddenNodeTypes: normalizeHiddenGraphNodeTypes(
        (params.get('hide') ?? '').split(',').filter(Boolean),
      ),
      // Cross-page memory links are on unless the shared link turned them
      // off: the overview requested them before the toggle existed.
      crossPageEdges: params.get('cross') !== '0',
      hiddenEdgeGroups: normalizeHiddenEdgeGroups(
        (params.get('hideEdges') ?? '').split(',').filter(Boolean),
      ),
      sortBy: DEFAULT_MEMORY_SORT_BY,
      sortOrder: DEFAULT_MEMORY_SORT_ORDER,
      importanceMin: null,
      importanceMax: null,
      q: null,
      mode: 'substring',
      updatedFrom: null,
      updatedTo: null,
    }
    parseQuery(query, route)
    return route
  }

  if (first === 'dashboard' && segments.length === 1) {
    return graphRouteFromParams(params, query)
  }

  if (first === 'memories' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const memoryId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (memoryId !== null) {
      route.focus = { type: 'memory', id: memoryId }
    } else {
      route.browser = 'memories'
    }
    return route
  }

  if (first === 'projects' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const projectId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (projectId !== null) {
      route.focus = { type: 'project', id: projectId }
    } else {
      route.browser = 'projects'
    }
    route.projectStatus = textParam(params, 'status')
    route.projectRepo = textParam(params, 'repo')
    return route
  }

  if (first === 'plans' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const planId = segments[1] ? optionalPositiveInt(segments[1]) : null
    const taskId = optionalPositiveInt(params.get('task'))
    route.browser = 'plans'
    route.browserId = taskId ?? planId
    route.planAnchorId = taskId !== null ? planId : null
    route.focus =
      taskId !== null
        ? { type: 'task', id: taskId }
        : planId !== null
          ? { type: 'plan', id: planId }
          : null
    route.planStatus = textParam(params, 'status')
    route.planView = params.get('view') === 'deps' ? 'deps' : 'board'
    return route
  }

  if (first === 'documents' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const documentId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (documentId !== null) {
      route.focus = { type: 'document', id: documentId }
    } else {
      route.browser = 'documents'
    }
    route.documentType = textParam(params, 'type')
    return route
  }

  if (first === 'code' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const artifactId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (artifactId !== null) {
      route.focus = { type: 'code_artifact', id: artifactId }
    } else {
      route.browser = 'code'
    }
    route.language = textParam(params, 'language')
    return route
  }

  if (first === 'files' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const fileId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (fileId !== null) {
      route.focus = { type: 'file', id: fileId }
    } else {
      route.browser = 'files'
    }
    route.mimeType = textParam(params, 'mime')
    return route
  }

  if (first === 'skills' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const skillId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (skillId !== null) {
      route.focus = { type: 'skill', id: skillId }
    } else {
      route.browser = 'skills'
    }
    return route
  }

  if (first === 'entities' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const entityId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (entityId !== null) {
      route.focus = { type: 'entity', id: entityId }
    } else {
      route.browser = 'entities'
    }
    route.entityType = parseEntityTypeName(textParam(params, 'type'))
    return route
  }

  if (first === 'sessions' && segments.length <= 2) {
    const route = graphRouteFromParams(params, query)
    const sessionId = segments[1] ? optionalPositiveInt(segments[1]) : null
    if (sessionId !== null) {
      route.browserId = sessionId
    } else {
      route.browser = 'sessions'
    }
    return route
  }

  if (first === 'timeline' && segments.length === 1) {
    const route = graphRouteFromParams(params, query)
    route.streamOpen = true
    route.streamEntity = textParam(params, 'entity')
    route.streamAction = textParam(params, 'action')
    route.streamPage = positiveInt(params.get('page'), 1)
    return route
  }

  if (first === 'search' && segments.length === 1) {
    const params = paramsOf(query)
    const q = params.get('q')
    return { kind: 'search', q: q === null || q === '' ? null : q }
  }

  if (first === 'projects' && segments.length <= 2) {
    const params = paramsOf(query)
    return {
      kind: 'projects',
      page: positiveInt(params.get('page'), 1),
      projectId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      status: textParam(params, 'status'),
      repoName: textParam(params, 'repo'),
    }
  }

  if (first === 'plans' && segments.length <= 2) {
    const params = paramsOf(query)
    const viewParam = params.get('view')
    return {
      kind: 'plans',
      page: positiveInt(params.get('page'), 1),
      planId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      taskId: optionalPositiveInt(params.get('task')),
      projectId: optionalPositiveInt(params.get('project')),
      status: textParam(params, 'status'),
      view: viewParam === 'deps' ? 'deps' : 'board',
    }
  }

  if (first === 'documents' && segments.length <= 2) {
    const params = paramsOf(query)
    return {
      kind: 'documents',
      page: positiveInt(params.get('page'), 1),
      documentId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      projectId: optionalPositiveInt(params.get('project')),
      documentType: textParam(params, 'type'),
    }
  }

  if (first === 'code' && segments.length <= 2) {
    const params = paramsOf(query)
    return {
      kind: 'code',
      page: positiveInt(params.get('page'), 1),
      artifactId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      projectId: optionalPositiveInt(params.get('project')),
      language: textParam(params, 'language'),
    }
  }

  if (first === 'files' && segments.length <= 2) {
    const params = paramsOf(query)
    return {
      kind: 'files',
      page: positiveInt(params.get('page'), 1),
      fileId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      projectId: optionalPositiveInt(params.get('project')),
      mimeType: textParam(params, 'mime'),
    }
  }

  if (first === 'skills' && segments.length <= 2) {
    const params = paramsOf(query)
    return {
      kind: 'skills',
      page: positiveInt(params.get('page'), 1),
      skillId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      projectId: optionalPositiveInt(params.get('project')),
      importanceMin: optionalPositiveInt(params.get('importance')),
    }
  }

  if (first === 'entities' && segments.length <= 2) {
    const params = paramsOf(query)
    const q = params.get('q')
    return {
      kind: 'entities',
      entityId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      page: positiveInt(params.get('page'), 1),
      entityType: parseEntityTypeName(textParam(params, 'type')),
      q: q === null || q === '' ? null : q,
    }
  }

  if (first === 'sessions' && segments.length <= 2) {
    const params = paramsOf(query)
    return {
      kind: 'sessions',
      sessionId: segments[1] ? optionalPositiveInt(segments[1]) : null,
      page: positiveInt(params.get('page'), 1),
    }
  }

  if (first === 'timeline' && segments.length === 1) {
    const params = paramsOf(query)
    return {
      kind: 'timeline',
      page: positiveInt(params.get('page'), 1),
      entityType: textParam(params, 'entity'),
      action: textParam(params, 'action'),
    }
  }

  return { kind: 'unknown' }
}

function queryString(values: Record<string, string | number | null>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (value !== null && value !== '') params.set(key, String(value))
  }
  const result = params.toString()
  return result ? `?${result}` : ''
}

export function memoriesHref(params: {
  memoryId?: number | null
  page?: number
  projectId?: number | null
  sortBy?: MemorySortBy
  sortOrder?: MemorySortOrder
  importanceMin?: number | null
  importanceMax?: number | null
  q?: string | null
  mode?: MemorySearchMode
  updatedFrom?: string | null
  updatedTo?: string | null
}): string {
  const memoryId = params.memoryId ?? null
  const query = queryString(memoryListQueryValues(params))
  return memoryId === null ? `#/memories${query}` : `#/memories/${memoryId}${query}`
}

export function graphHref(params: {
  focus?: GraphFocus | null
  depth?: number
  page?: number
  projectId?: number | null
  nodeTypes?: readonly GraphNodeType[]
  hiddenNodeTypes?: readonly GraphNodeType[]
  hiddenEdgeGroups?: readonly EdgeGroupId[]
  crossPageEdges?: boolean
  browser?: string | null
  browserId?: number | null
  browserIdRaw?: string | null
  planAnchorId?: number | null
  projectStatus?: string | null
  projectRepo?: string | null
  documentType?: string | null
  language?: string | null
  mimeType?: string | null
  entityType?: EntityTypeName | null
  planStatus?: string | null
  planView?: PlansView
  streamOpen?: boolean
  boardPlanId?: number | null
  boardMode?: 'eclipse' | 'stacked'
  inViewParam?: boolean | null
  streamParam?: boolean | null
  liveParam?: boolean | null
  streamEntity?: string | null
  streamAction?: string | null
  streamPage?: number
  sortBy?: MemorySortBy
  sortOrder?: MemorySortOrder
  importanceMin?: number | null
  importanceMax?: number | null
  q?: string | null
  mode?: MemorySearchMode
  updatedFrom?: string | null
  updatedTo?: string | null
  obsolete?: GraphObsoleteFilter | null
}): string {
  const depth = params.depth ?? 1
  const nodeTypes = normalizeGraphNodeTypes(params.nodeTypes ?? [])
  const defaultTypes =
    nodeTypes.length === CORE_GRAPH_NODE_TYPES.length &&
    nodeTypes.every((type, index) => type === CORE_GRAPH_NODE_TYPES[index])
  const query = queryString({
    node: params.focus ? `${params.focus.type}_${params.focus.id}` : null,
    depth: depth > 1 ? depth : null,
    ...memoryListQueryValues(params),
    types: defaultTypes ? null : nodeTypes.join(','),
    hide: normalizeHiddenGraphNodeTypes(params.hiddenNodeTypes ?? []).join(','),
    hideEdges: normalizeHiddenEdgeGroups(params.hiddenEdgeGroups ?? []).join(','),
    cross: params.crossPageEdges === false ? '0' : null,
    browser: params.browser ?? null,
    browserId: params.browserIdRaw ?? (params.browserId != null ? String(params.browserId) : null),
    planAnchor: params.planAnchorId ?? null,
    projectStatus: params.projectStatus ?? null,
    projectRepo: params.projectRepo ?? null,
    documentType: params.documentType ?? null,
    language: params.language ?? null,
    mime: params.mimeType ?? null,
    entityType: params.entityType ?? null,
    planStatus: params.planStatus ?? null,
    planView: params.planView === 'deps' ? 'deps' : null,
    // The stream defaults closed: only the open state is written.
    stream:
      params.streamParam === true || (params.streamParam == null && params.streamOpen) ? '1' : null,
    board: params.boardPlanId ?? null,
    boardMode: params.boardMode === 'stacked' ? 'stacked' : null,
    // Defaults are omitted: in-view defaults open, so only the
    // closed state is written.
    inview: params.inViewParam === false ? '0' : null,
    // Live updates default on: only the off state is written.
    live: params.liveParam === false ? '0' : null,
    streamEntity: params.streamEntity ?? null,
    streamAction: params.streamAction ?? null,
    streamPage: params.streamPage !== undefined && params.streamPage > 1 ? params.streamPage : null,
  })
  // Panel-local href builders (memoriesHref & friends) specify only
  // their own slice; graph-global view state they did not mention
  // (types/hide/hideEdges/budget/cross) carries over from the
  // current address so applying a browser search or filter never
  // silently resets the chosen node types. Explicitly-specified
  // fields (including empty arrays meaning "cleared") win.
  if (typeof window !== 'undefined') {
    const current = window.location.hash
    const currentQ = current.indexOf('?')
    if (currentQ >= 0) {
      const currentParams = new URLSearchParams(current.slice(currentQ + 1))
      const out = new URLSearchParams(query.startsWith('?') ? query.slice(1) : '')
      const checks: readonly (readonly [string, boolean])[] = [
        ['types', params.nodeTypes !== undefined],
        ['hide', params.hiddenNodeTypes !== undefined],
        ['hideEdges', params.hiddenEdgeGroups !== undefined],
        ['budget', params.budget !== undefined],
        ['cross', params.crossPageEdges !== undefined],
        // Surface state carries too: an anchor built for one record
        // must not silently close the board or panels behind it.
        ['board', params.boardPlanId !== undefined],
        ['boardMode', params.boardMode !== undefined],
        ['inview', params.inViewParam !== undefined],
        ['stream', params.streamParam !== undefined || params.streamOpen !== undefined],
        ['live', params.liveParam !== undefined],
        ['planAnchor', params.planAnchorId !== undefined],
      ]
      let changed = false
      for (const [key, specified] of checks) {
        if (!specified && !out.has(key) && currentParams.has(key)) {
          out.set(key, currentParams.get(key) ?? '')
          changed = true
        }
      }
      if (changed) {
        const qs = out.toString()
        return qs === '' ? '#/graph' : `#/graph?${qs}`
      }
    }
  }
  return `#/graph${query}`
}

/**
 * Every graph link keeps the whole route, so changing one control never
 * drops the others from the address bar.
 */
export function graphRouteHref(
  route: GraphRoute,
  overrides: {
    focus?: GraphFocus | null
    depth?: number
    nodeTypes?: GraphNodeType[]
    hiddenNodeTypes?: GraphNodeType[]
    hiddenEdgeGroups?: readonly EdgeGroupId[]
    projectId?: number | null
    budget?: GraphNodeBudget | string | null
    crossPageEdges?: boolean
    browser?: string | null
    browserId?: number | null
    browserIdRaw?: string | null
    planAnchorId?: number | null
    projectStatus?: string | null
    projectRepo?: string | null
    documentType?: string | null
    language?: string | null
    mimeType?: string | null
    entityType?: EntityTypeName | null
    planStatus?: string | null
    planView?: PlansView
    streamOpen?: boolean
    boardPlanId?: number | null
    boardMode?: 'eclipse' | 'stacked'
    inViewParam?: boolean | null
    streamParam?: boolean | null
    liveParam?: boolean | null
    streamEntity?: string | null
    streamAction?: string | null
    streamPage?: number
    q?: string | null
    obsolete?: GraphObsoleteFilter | null
  } = {},
): string {
  return graphHref({
    focus: overrides.focus === undefined ? route.focus : overrides.focus,
    depth: overrides.depth ?? route.depth,
    page: route.page,
    projectId: overrides.projectId === undefined ? route.projectId : overrides.projectId,
    nodeTypes: overrides.nodeTypes ?? route.nodeTypes,
    hiddenNodeTypes: overrides.hiddenNodeTypes ?? route.hiddenNodeTypes,
    hiddenEdgeGroups: overrides.hiddenEdgeGroups ?? route.hiddenEdgeGroups,
    budget: overrides.budget === undefined ? route.budget : overrides.budget,
    crossPageEdges: overrides.crossPageEdges ?? route.crossPageEdges,
    browser: overrides.browser === undefined ? route.browser : overrides.browser,
    browserId:
      overrides.browserIdRaw === null
        ? null
        : overrides.browserId === undefined
          ? route.browserId
          : overrides.browserId,
    browserIdRaw:
      overrides.browserIdRaw !== undefined
        ? overrides.browserIdRaw
        : overrides.browserId !== undefined
          ? null
          : route.browserIdRaw,
    planAnchorId:
      overrides.planAnchorId === undefined ? route.planAnchorId : overrides.planAnchorId,
    projectStatus:
      overrides.projectStatus === undefined ? route.projectStatus : overrides.projectStatus,
    projectRepo: overrides.projectRepo === undefined ? route.projectRepo : overrides.projectRepo,
    documentType:
      overrides.documentType === undefined ? route.documentType : overrides.documentType,
    language: overrides.language === undefined ? route.language : overrides.language,
    mimeType: overrides.mimeType === undefined ? route.mimeType : overrides.mimeType,
    entityType: overrides.entityType === undefined ? route.entityType : overrides.entityType,
    planStatus: overrides.planStatus === undefined ? route.planStatus : overrides.planStatus,
    planView: overrides.planView ?? route.planView,
    streamOpen: overrides.streamOpen ?? route.streamOpen,
    boardPlanId: overrides.boardPlanId === undefined ? route.boardPlanId : overrides.boardPlanId,
    boardMode: overrides.boardMode ?? route.boardMode,
    inViewParam: overrides.inViewParam === undefined ? route.inViewParam : overrides.inViewParam,
    streamParam: overrides.streamParam === undefined ? route.streamParam : overrides.streamParam,
    liveParam: overrides.liveParam === undefined ? route.liveParam : overrides.liveParam,
    streamEntity:
      overrides.streamEntity === undefined ? route.streamEntity : overrides.streamEntity,
    streamAction:
      overrides.streamAction === undefined ? route.streamAction : overrides.streamAction,
    streamPage: overrides.streamPage ?? route.streamPage,
    sortBy: route.sortBy,
    sortOrder: route.sortOrder,
    importanceMin: route.importanceMin,
    importanceMax: route.importanceMax,
    q: overrides.q === undefined ? route.q : overrides.q,
    mode: route.mode,
    updatedFrom: route.updatedFrom,
    updatedTo: route.updatedTo,
    obsolete: overrides.obsolete === undefined ? route.obsolete : overrides.obsolete,
  })
}

export function searchHref(params: { q?: string | null } = {}): string {
  return `#/search${queryString({ q: params.q ?? null })}`
/**
 * Panel links: the hosted screens navigate by graph parameters (the
 * focused record plus its collection panel and filters), never to a
 * per-type address. Dock clicks on these are intercepted by the shell
 * and select the record in place; the href matters for modifier clicks
 * and for landing states.
 */
export function memoriesHref(params: {
  memoryId?: number | null
  page?: number
  projectId?: number | null
  sortBy?: MemorySortBy
  sortOrder?: MemorySortOrder
  importanceMin?: number | null
  importanceMax?: number | null
  q?: string | null
  mode?: MemorySearchMode
  updatedFrom?: string | null
  updatedTo?: string | null
  obsolete?: GraphObsoleteFilter | null
}): string {
  return graphHref({
    focus: params.memoryId ? { type: 'memory', id: params.memoryId } : null,
    browser: 'memories',
    page: params.page,
    projectId: params.projectId,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    importanceMin: params.importanceMin,
    importanceMax: params.importanceMax,
    q: params.q,
    mode: params.mode,
    updatedFrom: params.updatedFrom,
    updatedTo: params.updatedTo,
    obsolete: params.obsolete,
  })
}

export function projectsHref(params: {
  projectId?: number | null
  page?: number
  status?: string | null
  repoName?: string | null
}): string {
  const page = params.page ?? 1
  const query = queryString({
    page: page > 1 ? page : null,
    status: params.status ?? null,
    repo: params.repoName ?? null,
  })
  const projectId = params.projectId ?? null
  return projectId === null ? `#/projects${query}` : `#/projects/${projectId}${query}`
}

export function plansHref(params: {
  planId?: number | null
  taskId?: number | null
  page?: number
  projectId?: number | null
  status?: string | null
  view?: PlansView
}): string {
  const planId = params.planId ?? null
  const taskId = params.taskId ?? null
  return graphHref({
    focus:
      taskId !== null
        ? { type: 'task', id: taskId }
        : planId !== null
          ? { type: 'plan', id: planId }
          : null,
    browser: 'plans',
    browserId: taskId ?? planId,
    page: params.page,
    projectId: params.projectId,
    planStatus: params.status,
    planView: params.view,
  })
  return planId === null ? `#/plans${query}` : `#/plans/${planId}${query}`
}

export function documentsHref(params: {
  documentId?: number | null
  page?: number
  projectId?: number | null
  documentType?: string | null
}): string {
  const documentId = params.documentId ?? null
  const page = params.page ?? 1
  const query = queryString({
    page: page > 1 ? page : null,
    project: params.projectId ?? null,
    type: params.documentType ?? null,
  })
  return documentId === null ? `#/documents${query}` : `#/documents/${documentId}${query}`
}

export function codeHref(params: {
  artifactId?: number | null
  page?: number
  projectId?: number | null
  language?: string | null
}): string {
  const artifactId = params.artifactId ?? null
  const page = params.page ?? 1
  const query = queryString({
    page: page > 1 ? page : null,
    project: params.projectId ?? null,
    language: params.language ?? null,
  })
  return artifactId === null ? `#/code${query}` : `#/code/${artifactId}${query}`
}

export function filesHref(params: {
  fileId?: number | null
  page?: number
  projectId?: number | null
  mimeType?: string | null
}): string {
  const fileId = params.fileId ?? null
  const page = params.page ?? 1
  const query = queryString({
    page: page > 1 ? page : null,
    project: params.projectId ?? null,
    mime: params.mimeType ?? null,
  })
  return fileId === null ? `#/files${query}` : `#/files/${fileId}${query}`
}

export function skillsHref(params: {
  skillId?: number | null
  page?: number
  projectId?: number | null
  importanceMin?: number | null
}): string {
  const skillId = params.skillId ?? null
  const page = params.page ?? 1
  const query = queryString({
    page: page > 1 ? page : null,
    project: params.projectId ?? null,
    importance: params.importanceMin ?? null,
  })
  return skillId === null ? `#/skills${query}` : `#/skills/${skillId}${query}`
}

export function entitiesHref(params: {
  entityId?: number | null
  page?: number
  entityType?: EntityTypeName | null
  q?: string | null
}): string {
  const entityId = params.entityId ?? null
  const page = params.page ?? 1
  const query = queryString({
    q: params.q ?? null,
    type: params.entityType ?? null,
    page: page > 1 ? page : null,
  })
  return entityId === null ? `#/entities${query}` : `#/entities/${entityId}${query}`
}

export function timelineHref(params: {
  page?: number
  entityType?: string | null
  action?: string | null
}): string {
  const page = params.page ?? 1
  const query = queryString({
    page: page > 1 ? page : null,
    entity: params.entityType ?? null,
    action: params.action ?? null,
  })
  return `#/timeline${query}`
}

export function sessionsHref(params: { sessionId?: number | null; page?: number } = {}): string {
  const sessionId = params.sessionId ?? null
  const page = params.page ?? 1
  const query = queryString({ page: page > 1 ? page : null })
  return sessionId === null ? `#/sessions${query}` : `#/sessions/${sessionId}${query}`
}

export function navigate(href: string): void {
  if (window.location.hash === href) return
  window.location.hash = href.startsWith('#') ? href.slice(1) : href
}

/**
 * Rewrite the current history entry instead of pushing a new one, so Back
 * after a rewrite does not return to the entry that was just replaced.
 */
export function replaceNavigate(href: string): void {
  if (window.location.hash === href) return
  window.history.replaceState(null, '', href)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** List URL when Escape closes a resource detail pane; null when not on a detail route. */
export function detailEscapeHref(route: AppRoute): string | null {
  switch (route.kind) {
    case 'memories':
      if (route.memoryId === null) return null
      return memoriesHref({
        memoryId: null,
        page: route.page,
        projectId: route.projectId,
        sortBy: route.sortBy,
        sortOrder: route.sortOrder,
        importanceMin: route.importanceMin,
        importanceMax: route.importanceMax,
        q: route.q,
        mode: route.mode,
        updatedFrom: route.updatedFrom,
        updatedTo: route.updatedTo,
      })
    case 'entities':
      if (route.entityId === null) return null
      return entitiesHref({ page: route.page, entityType: route.entityType })
    case 'plans':
      if (route.planId === null) return null
      if (route.taskId !== null) {
        return plansHref({
          page: route.page,
          projectId: route.projectId,
          status: route.status,
          planId: route.planId,
        })
      }
      return plansHref({ page: route.page, projectId: route.projectId, status: route.status })
    case 'projects':
      if (route.projectId === null) return null
      return projectsHref({ page: route.page, status: route.status, repoName: route.repoName })
    case 'documents':
      if (route.documentId === null) return null
      return documentsHref({
        page: route.page,
        projectId: route.projectId,
        documentType: route.documentType,
      })
    case 'code':
      if (route.artifactId === null) return null
      return codeHref({
        page: route.page,
        projectId: route.projectId,
        language: route.language,
      })
    case 'files':
      if (route.fileId === null) return null
      return filesHref({
        page: route.page,
        projectId: route.projectId,
        mimeType: route.mimeType,
      })
    case 'skills':
      if (route.skillId === null) return null
      return skillsHref({
        page: route.page,
        projectId: route.projectId,
        importanceMin: route.importanceMin,
      })
    default:
      return null
  }
}

function subscribe(callback: () => void): () => void {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function getHash(): string {
  return window.location.hash
}

export function useHashRoute(): AppRoute {
  const hash = useSyncExternalStore(subscribe, getHash, () => '#/memories')
  return parseRoute(hash)
}
