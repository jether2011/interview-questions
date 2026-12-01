/**
 * Hand-maintained OpenAPI spec (E4-S5). @nestjs/swagger v11 is incompatible
 * with NestJS 12 and v12 is alpha-only — a curated spec is dependency-free,
 * and the API surface is small enough to keep accurate. Dev-only exposure.
 */
export const OPENAPI_SPEC = {
  openapi: '3.0.3',
  info: {
    title: 'JInterview Lab API',
    version: '0.1.0',
    description: 'Multitenant interview-preparation content platform. Cookie session auth for the web app; x-api-key for external integrations.'
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'jt_access' },
      csrfToken: { type: 'apiKey', in: 'header', name: 'x-csrf-token' },
      integrationKey: { type: 'apiKey', in: 'header', name: 'x-api-key' }
    },
    schemas: {
      Error: {
        type: 'object',
        properties: { statusCode: { type: 'integer' }, message: {} }
      },
      TopicSummary: {
        type: 'object',
        properties: {
          slug: { type: 'string' }, title: { type: 'string' }, category: { type: 'string' },
          summary: { type: 'string' }, scope: { type: 'string', enum: ['GLOBAL', 'PRIVATE'] },
          questionCount: { type: 'integer' }, sectionCount: { type: 'integer' }
        }
      },
      TopicInput: {
        type: 'object',
        required: ['slug', 'title'],
        properties: {
          slug: { type: 'string', pattern: '^[a-z0-9][a-z0-9-]{1,120}$' },
          title: { type: 'string' },
          category: { type: 'string' }, summary: { type: 'string' },
          questions: { type: 'array', items: { type: 'object' } },
          sections: { type: 'array', items: { type: 'object' } }
        }
      },
      ScenarioInput: {
        type: 'object',
        required: ['slug', 'title'],
        properties: {
          slug: { type: 'string', pattern: '^[a-z0-9][a-z0-9-]{1,120}$' },
          title: { type: 'string', minLength: 2, maxLength: 200 },
          summary: { type: 'string', maxLength: 5000 },
          questionKey: { type: 'string', maxLength: 300 },
          level: { type: 'integer', minimum: 0, maximum: 5 },
          levelLabel: { type: 'string', maxLength: 120 },
          keyConcepts: { type: 'array', maxItems: 30, items: { type: 'string' } },
          references: { type: 'array', maxItems: 20, items: { type: 'object', properties: { label: { type: 'string' }, url: { type: 'string', format: 'uri' } } } },
          focus: { type: 'array', maxItems: 40, items: { type: 'string' } },
          nodes: {
            type: 'array', maxItems: 120,
            items: {
              type: 'object', required: ['id', 'label', 'x', 'y', 'step'],
              properties: {
                id: { type: 'string', pattern: '^[a-z0-9][a-z0-9-]*$' }, label: { type: 'string', maxLength: 120 },
                sub: { type: 'string', maxLength: 160 }, note: { type: 'string', maxLength: 500 }, type: { type: 'string', maxLength: 60 },
                x: { type: 'number', minimum: -10000, maximum: 10000 }, y: { type: 'number', minimum: -10000, maximum: 10000 },
                step: { type: 'integer', minimum: 0 }
              }
            },
            description: 'Geometry cross-rules (422): node ids unique, edge endpoints reference existing nodes, step indexes within steps length'
          },
          edges: {
            type: 'array', maxItems: 200,
            items: {
              type: 'object', required: ['from', 'to', 'step'],
              properties: { from: { type: 'string' }, to: { type: 'string' }, step: { type: 'integer', minimum: 0 }, label: { type: 'string', maxLength: 160 } }
            }
          },
          steps: { type: 'array', maxItems: 30, items: { type: 'object', required: ['title'], properties: { title: { type: 'string', maxLength: 200 }, body: { type: 'string', maxLength: 20000 } } } },
          checklist: { type: 'array', maxItems: 40, items: { type: 'string' } },
          maturity: { type: 'string', enum: ['outline', 'interactive'] },
          media: { type: 'object', properties: { mp4: { type: 'string' }, poster: { type: 'string' }, compositionId: { type: 'string' } } }
        }
      },
      RecallState: {
        type: 'object',
        properties: {
          topicSlug: { type: 'string' },
          questionIndex: { type: 'integer' },
          questionKey: { type: 'string', description: 'sha256 of normalized question text' },
          question: { type: 'string' },
          lastRating: { type: 'string', enum: ['again', 'hard', 'good', 'easy'] },
          intervalMs: { type: 'integer' },
          dueAt: { type: 'string', format: 'date-time' },
          reps: { type: 'integer' },
          lapses: { type: 'integer' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['auth'], summary: 'Register a new account',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 10 } } } } } },
        responses: { '201': { description: 'registered, session cookies set' }, '409': { description: 'email already registered' }, '422': { description: 'validation failed' } }
      }
    },
    '/auth/login': {
      post: {
        tags: ['auth'], summary: 'Login — strict rate limit 5/min per IP',
        responses: { '200': { description: 'session cookies set' }, '401': { description: 'invalid credentials' }, '429': { description: 'too many attempts' } }
      }
    },
    '/auth/refresh': { post: { tags: ['auth'], summary: 'Rotate the refresh token pair — reuse kills the session family', responses: { '200': { description: 'rotated' }, '401': { description: 'invalid/reused/expired' } } } },
    '/auth/logout': { post: { tags: ['auth'], security: [{ cookieAuth: [] }, { csrfToken: [] }], responses: { '200': { description: 'logged out' }, '403': { description: 'CSRF token missing' } } } },
    '/auth/me': { get: { tags: ['auth'], security: [{ cookieAuth: [] }], responses: { '200': { description: 'current identity' }, '401': { description: 'unauthenticated' } } } },
    '/auth/password-reset/request': { post: { tags: ['auth'], summary: 'Always 202 — never reveals account existence', responses: { '202': { description: 'accepted' } } } },
    '/auth/password-reset/confirm': { post: { tags: ['auth'], responses: { '200': { description: 'password reset; all sessions revoked' }, '401': { description: 'invalid/expired/single-use token' } } } },
    '/catalog/topics': { get: { tags: ['catalog'], security: [{ cookieAuth: [] }], summary: 'Cached catalog list (global + own private)', responses: { '200': { description: 'topic summaries', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/TopicSummary' } } } } } } } },
    '/catalog/topics/{slug}': { get: { tags: ['catalog'], security: [{ cookieAuth: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'topic detail' }, '404': { description: 'not found (or invisible cross-tenant)' } } } },
    '/catalog/scenarios': { get: { tags: ['catalog'], security: [{ cookieAuth: [] }], responses: { '200': { description: 'system design scenarios' } } } },
    '/catalog/visual-lessons/{slug}': { get: { tags: ['catalog'], security: [{ cookieAuth: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'guided visual lesson with steps' }, '404': { description: 'not found' } } } },
    '/admin/content/topics': {
      post: { tags: ['admin'], security: [{ cookieAuth: [] }, { csrfToken: [] }], summary: 'Create global content (ADMIN, idempotency-key supported)', requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/TopicInput' } } } }, responses: { '201': { description: 'created' }, '403': { description: 'not admin' }, '422': { description: 'validation failed' } } }
    },
    '/admin/content/topics/{slug}': {
      patch: { tags: ['admin'], security: [{ cookieAuth: [] }, { csrfToken: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'updated' }, '404': { description: 'not found' } } },
      delete: { tags: ['admin'], security: [{ cookieAuth: [] }, { csrfToken: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'deleted' } } }
    },
    '/admin/content/scenarios': {
      post: { tags: ['admin'], security: [{ cookieAuth: [] }, { csrfToken: [] }], summary: 'Create global scenario (ADMIN, idempotency-key supported) — developer-produced curation lane', requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/ScenarioInput' } } } }, responses: { '201': { description: 'created' }, '403': { description: 'not admin' }, '422': { description: 'validation failed or broken geometry' } } }
    },
    '/admin/content/scenarios/{slug}': {
      patch: { tags: ['admin'], security: [{ cookieAuth: [] }, { csrfToken: [] }], summary: 'PATCH replaces arrays wholesale; geometry re-validated on the effective document', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'updated' }, '404': { description: 'not found' }, '422': { description: 'validation failed or broken geometry' } } },
      delete: { tags: ['admin'], security: [{ cookieAuth: [] }, { csrfToken: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'deleted' } } }
    },
    '/me/content/topics': {
      get: { tags: ['private'], security: [{ cookieAuth: [] }], responses: { '200': { description: 'own private topics' } } },
      post: { tags: ['private'], security: [{ cookieAuth: [] }, { csrfToken: [] }], summary: 'Create private content — plan-limited', responses: { '201': { description: 'created' }, '403': { description: 'PLAN_LIMIT_REACHED' } } }
    },
    '/me/content/topics/{slug}': {
      patch: { tags: ['private'], security: [{ cookieAuth: [] }, { csrfToken: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'updated' }, '404': { description: 'not found or not owned' } } },
      delete: { tags: ['private'], security: [{ cookieAuth: [] }, { csrfToken: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'deleted' } } }
    },
    '/me/practice/due': {
      get: {
        tags: ['practice'], security: [{ cookieAuth: [] }],
        summary: 'Due recall queue across visible topics',
        responses: { '200': { description: 'due recall states', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/RecallState' } } } } }, '401': { description: 'unauthenticated' } }
      }
    },
    '/me/practice/topics/{slug}/recall': {
      get: {
        tags: ['practice'], security: [{ cookieAuth: [] }],
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'per-question recall states for this account', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/RecallState' } } } } }, '404': { description: 'topic not found or invisible' } }
      }
    },
    '/me/practice/topics/{slug}/rate': {
      post: {
        tags: ['practice'], security: [{ cookieAuth: [] }, { csrfToken: [] }],
        summary: 'Server-authoritatively schedule the next recall for a question',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['questionIndex', 'rating'], properties: { questionIndex: { type: 'integer', minimum: 0 }, rating: { type: 'string', enum: ['again', 'hard', 'good', 'easy'] } } } } } },
        responses: { '201': { description: 'recall state persisted', content: { 'application/json': { schema: { $ref: '#/components/schemas/RecallState' } } } }, '403': { description: 'CSRF token missing/mismatch' }, '422': { description: 'invalid rating or question index' } }
      }
    },
    '/me/api-keys': {
      post: { tags: ['integration'], security: [{ cookieAuth: [] }, { csrfToken: [] }], summary: 'Mint a scoped integration key — raw value shown once', responses: { '201': { description: 'raw key + prefix' } } },
      get: { tags: ['integration'], security: [{ cookieAuth: [] }], responses: { '200': { description: 'key inventory with usage counts' } } }
    },
    '/integration/content/topics': {
      get: { tags: ['integration'], security: [{ integrationKey: [] }], summary: 'External read — private content only', responses: { '200': { description: 'topics' }, '401': { description: 'invalid/revoked key' } } },
      post: { tags: ['integration'], security: [{ integrationKey: [] }], summary: 'External write — structurally impossible to write global', responses: { '201': { description: 'created' }, '403': { description: 'key lacks write scope' } } }
    },
    '/integration/content/scenarios': {
      get: { tags: ['integration'], security: [{ integrationKey: [] }], summary: 'List own private scenarios', responses: { '200': { description: 'scenarios' }, '401': { description: 'invalid/revoked key' } } },
      post: { tags: ['integration'], security: [{ integrationKey: [] }], summary: 'Create scenario — scope structurally forced PRIVATE', requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/ScenarioInput' } } } }, responses: { '201': { description: 'created' }, '403': { description: 'key lacks write scope' }, '422': { description: 'validation failed or broken geometry' } } }
    },
    '/integration/content/scenarios/{slug}': {
      get: { tags: ['integration'], security: [{ integrationKey: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'own scenario document' }, '404': { description: 'not found or not owned' } } },
      patch: { tags: ['integration'], security: [{ integrationKey: [] }], summary: 'PATCH replaces arrays wholesale; geometry re-validated on the effective document', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'updated' }, '404': { description: 'not found or not owned' }, '422': { description: 'validation failed or broken geometry' } } },
      delete: { tags: ['integration'], security: [{ integrationKey: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'deleted' }, '404': { description: 'not found or not owned' } } }
    }
  }
} as const;
