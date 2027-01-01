import { LectureItem, LecturePhase } from '../types/arch';

export const LECTURE_PHASES: LecturePhase[] = [
  'Dev & API',
  'Frontend & UX',
  'QA & Perf',
  'Deploy & Security',
  'Products',
  'Distributed & Async',
  'Observability & Resilience',
  'AI & Analytics',
];

export const LECTURES: LectureItem[] = [
  {
    id: 1,
    title: 'Building the foundation: APIs & Orders',
    shortTitle: 'APIs & Orders',
    phase: 'Dev & API',
    stageId: 'dev',
    defaultBranch: 'week-01/lecture-01-orders-api',
    branchHint: 'Edit to match your GitLab branch for Week 1',
    summary: 'Design RESTful endpoints with resource nouns (/items, /orders), accurate HTTP status codes, and integer cents for money so floating-point rounding never steals a cent.',
    keyPoints: [
      'Use nouns in URLs (/items, /items/{id}, /orders) and HTTP verbs for actions.',
      'Always store prices as integer cents (e.g. 999 for $9.99), never float64.',
      'Structure checkout-api cleanly: main.go, handlers/, models/, store/.',
      'Verify handlers early with go test -v ./handlers/.',
    ],
    whereItLives: 'checkout-api/handlers/orders.go · models/order.go',
    dependencies: ['Go net/http', 'encoding/json', 'go test'],
    simulation: 'api',
    bubbleAnim: 'idemp',
    bubbleTitle: 'REST API',
    bubbleCaption: 'Client POST /orders → JSON decode → 201 Created',
    snippets: [
      {
        label: 'Go Handler',
        language: 'go',
        filePath: 'checkout-api/handlers/orders.go',
        code: `func (h *Handler) CreateOrder(w http.ResponseWriter, r *http.Request) {
    var req CreateOrderRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON"})
        return
    }
    // Price is always int64 cents, never float
    totalCents := int64(0)
    for _, line := range req.Items {
        totalCents += line.UnitPriceCents * int64(line.Qty)
    }
    writeJSON(w, http.StatusCreated, Order{ID: newID(), TotalCents: totalCents})
}`,
      },
      {
        label: 'Handler Test',
        language: 'go',
        filePath: 'checkout-api/handlers/orders_test.go',
        code: `// Run: go test -v ./handlers/
func TestCreateOrder_Returns201(t *testing.T) {
    body := strings.NewReader(\`{"items":[{"item_id":1,"qty":2,"unit_price_cents":999}]}\`)
    req := httptest.NewRequest(http.MethodPost, "/orders", body)
    rec := httptest.NewRecorder()
    h.CreateOrder(rec, req)
    if rec.Code != http.StatusCreated {
        t.Fatalf("expected 201, got %d", rec.Code)
    }
}`,
      },
    ],
  },
  {
    id: 2,
    title: 'State and idempotency in API design',
    shortTitle: 'State & Idempotency',
    phase: 'Dev & API',
    stageId: 'cart',
    secondaryStages: ['checkout', 'dev'],
    defaultBranch: 'week-01/lecture-02-idempotency',
    branchHint: 'Edit to match your GitLab branch for Idempotency',
    summary: 'Networks time out and players mash checkout twice. Scoped Idempotency-Key headers and an explicit order state machine turn scary retries into safe replays.',
    keyPoints: [
      'Scope every key by (UserID, Endpoint, Idempotency-Key) so users cannot leak keys.',
      'Order lifecycle: CART_ACTIVE → ORDER_CREATED → PAYMENT_PENDING → PAID → FULFILLED.',
      'Use 24h TTL for checkout keys, permanent retention for payment audit records.',
      'Retry only transient errors (timeout, 429, 502, 503); never retry 400/422.',
    ],
    whereItLives: 'checkout-api/middleware/idempotency.go · store/orders.go',
    dependencies: ['PostgreSQL UNIQUE', 'UUID v4', 'HTTP Idempotency-Key'],
    simulation: 'idempotency',
    bubbleAnim: 'idemp',
    bubbleTitle: 'Idempotency',
    bubbleCaption: 'Same key retried → cached order returned, no double charge',
    snippets: [
      {
        label: 'Go Middleware',
        language: 'go',
        filePath: 'checkout-api/middleware/idempotency.go',
        code: `key := r.Header.Get("Idempotency-Key")
scopeKey := fmt.Sprintf("%s:%s:%s", userID, r.URL.Path, key)

if cached, ok := s.idempStore.Get(r.Context(), scopeKey); ok {
    w.Header().Set("X-Idempotent-Replay", "true")
    w.WriteHeader(cached.StatusCode)
    _, _ = w.Write(cached.Body)
    return
}
// First time: execute handler, persist response body & status`,
      },
      {
        label: 'State Machine',
        language: 'text',
        filePath: 'docs/order-states.txt',
        code: `CART_ACTIVE
  └─ POST /orders ────────────► ORDER_CREATED
        └─ POST /pay ─────────► PAYMENT_PENDING
              ├─ webhook ok ──► PAID ─► FULFILLMENT_PENDING ─► FULFILLED
              └─ declined ────► PAYMENT_FAILED ─► ORDER_CANCELLED`,
      },
    ],
  },
  {
    id: 3,
    title: 'Data persistence & code organization',
    shortTitle: 'DB Persistence',
    phase: 'Dev & API',
    stageId: 'dev',
    defaultBranch: 'week-02/lecture-01-postgres-store',
    branchHint: 'Edit to match your GitLab branch for DB migrations',
    summary: 'Move from in-memory maps to PostgreSQL using versioned migrations, pgxpool connection pooling, row-level locking, and expand-contract zero-downtime schema changes.',
    keyPoints: [
      'Use pgxpool instead of a single pgx.Conn so concurrent requests do not crash.',
      'Protect stock deduction with SELECT ... FOR UPDATE inside a DB transaction.',
      'Make writes safe on conflict with INSERT ... ON CONFLICT DO NOTHING.',
      'Deploy schema changes safely using expand → deploy → contract (3 deploys).',
    ],
    whereItLives: 'checkout-api/migrations/ · store/postgres.go',
    dependencies: ['PostgreSQL', 'pgxpool', 'SQL migrations'],
    simulation: 'api',
    bubbleAnim: 'idemp',
    bubbleTitle: 'PostgreSQL',
    bubbleCaption: 'Pool + transactions + FOR UPDATE prevent overselling',
    snippets: [
      {
        label: 'SQL Migration',
        language: 'sql',
        filePath: 'migrations/0008_add_quantity_and_locks.up.sql',
        code: `ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS quantity INT NOT NULL DEFAULT 1
  CHECK (quantity > 0);

CREATE TABLE IF NOT EXISTS processed_messages (
  message_id TEXT PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
      },
      {
        label: 'Go pgxpool',
        language: 'go',
        filePath: 'checkout-api/store/postgres.go',
        code: `tx, err := s.pool.Begin(ctx)
if err != nil { return err }
defer tx.Rollback(ctx) // safe no-op after Commit

var stock int
err = tx.QueryRow(ctx,
    "SELECT stock FROM items WHERE id = $1 FOR UPDATE", itemID,
).Scan(&stock)
if stock < qty { return ErrOutOfStock }
return tx.Commit(ctx)`,
      },
    ],
  },
  {
    id: 4,
    title: 'App security Basic',
    shortTitle: 'AppSec Basics',
    phase: 'Deploy & Security',
    stageId: 'login',
    secondaryStages: ['dev'],
    defaultBranch: 'week-02/lecture-02-security-basics',
    branchHint: 'Edit to match your GitLab branch for Security Basics',
    summary: 'Build security habits from day one: separate Authentication (401) from Authorization (403), parameterize every SQL query, return generic errors, and never commit .env files.',
    keyPoints: [
      'AuthN (who are you? → 401) is distinct from AuthZ (do you own this order? → 403).',
      'Always use parameterized SQL ($1, $2) — never concatenate user strings.',
      'Never leak stack traces, DB errors, or JWT secrets in HTTP responses.',
      'Keep secrets in runtime env vars / Vault and commit only .env.example.',
    ],
    whereItLives: 'checkout-api/middleware/auth.go · store/queries.go',
    dependencies: ['Parameterized SQL', 'JWT', 'Env Secrets'],
    simulation: 'auth',
    bubbleAnim: 'jwt',
    bubbleTitle: 'AuthN vs AuthZ',
    bubbleCaption: '401 missing identity · 403 wrong owner',
    snippets: [
      {
        label: 'Go Ownership Check',
        language: 'go',
        filePath: 'checkout-api/handlers/orders.go',
        code: `order, err := h.store.GetOrder(r.Context(), orderID)
if errors.Is(err, store.ErrNotFound) {
    writeError(w, 404, "ORDER_NOT_FOUND", "order not found")
    return
}
if order.UserID != currentUserID(r.Context()) {
    // Authorization check prevents Alice reading Bob's order
    writeError(w, 403, "FORBIDDEN", "not allowed to access this order")
    return
}`,
      },
    ],
  },
  {
    id: 5,
    title: 'React foundations for checkout-ui',
    shortTitle: 'React Foundations',
    phase: 'Frontend & UX',
    stageId: 'store',
    defaultBranch: 'week-03/lecture-01-react-foundations',
    branchHint: 'Edit to match your GitLab branch for React Foundations',
    summary: 'Understand the browser pipeline from HTML → DOM → JavaScript → React and build reusable JSX catalog cards using typed props in checkout-ui.',
    keyPoints: [
      'React maps application state directly to UI components via a virtual DOM.',
      'Pass item data downward with props; keep components focused and predictable.',
      'Use className, htmlFor, and explicit key props on mapped catalog lists.',
      'Format integer cents to display currency at the UI boundary only.',
    ],
    whereItLives: 'checkout-ui/src/components/ItemCard.tsx',
    dependencies: ['React 19', 'TypeScript', 'Vite'],
    simulation: 'visualdiff',
    bubbleAnim: 'diff',
    bubbleTitle: 'Component Tree',
    bubbleCaption: 'Props flow down: StorePage → ItemGrid → ItemCard',
    snippets: [
      {
        label: 'ItemCard.tsx',
        language: 'tsx',
        filePath: 'checkout-ui/src/components/ItemCard.tsx',
        code: `type ItemProps = {
  id: number;
  name: string;
  priceCents: number;
  onAdd: (id: number) => void;
};

export function ItemCard({ id, name, priceCents, onAdd }: ItemProps) {
  return (
    <article className="item-card">
      <h3>{name}</h3>
      <span>\${(priceCents / 100).toFixed(2)}</span>
      <button onClick={() => onAdd(id)}>Add to cart</button>
    </article>
  );
}`,
      },
    ],
  },
  {
    id: 6,
    title: 'Interactivity and react hooks',
    shortTitle: 'React Hooks',
    phase: 'Frontend & UX',
    stageId: 'store',
    secondaryStages: ['cart'],
    defaultBranch: 'week-03/lecture-02-react-hooks',
    branchHint: 'Edit to match your GitLab branch for React Hooks',
    summary: 'Power cart mutations, async fetches, and loading states cleanly with useState, useEffect (running after paint), and useReducer — while disabling buttons to stop double clicks.',
    keyPoints: [
      'useEffect runs after paint; pass [] to run once on mount and return cleanup functions.',
      'Prefer useReducer when loading, error, and data transitions belong together.',
      'Disable checkout submit buttons while a request is in flight.',
      'Never mutate state arrays directly — always return a new reference.',
    ],
    whereItLives: 'checkout-ui/src/hooks/useCart.ts',
    dependencies: ['useState', 'useEffect', 'useReducer'],
    simulation: 'idempotency',
    bubbleAnim: 'idemp',
    bubbleTitle: 'Hooks State',
    bubbleCaption: 'useReducer coordinates idle → loading → success/error',
    snippets: [
      {
        label: 'useReducer',
        language: 'tsx',
        filePath: 'checkout-ui/src/hooks/useCheckout.ts',
        code: `type State = { status: 'idle' | 'submitting' | 'paid' | 'error'; error?: string };

function reducer(state: State, action: { type: string; msg?: string }): State {
  switch (action.type) {
    case 'SUBMIT': return { status: 'submitting' };
    case 'SUCCESS': return { status: 'paid' };
    case 'FAIL': return { status: 'error', error: action.msg };
    default: return state;
  }
}`,
      },
    ],
  },
  {
    id: 7,
    title: 'Connecting APIs and Building Dynamic UI',
    shortTitle: 'API + Dynamic UI',
    phase: 'Frontend & UX',
    stageId: 'login',
    secondaryStages: ['store'],
    defaultBranch: 'week-04/lecture-02-connect-api',
    branchHint: 'Edit to match your GitLab branch for Week 4 API integration',
    summary: 'Wire checkout-ui to checkout-api using an Axios instance with JWT Bearer interceptors, CORS headers, and safe token storage tradeoffs (avoiding raw localStorage for sensitive tokens).',
    keyPoints: [
      'Attach Authorization: Bearer <token> centrally via an Axios request interceptor.',
      'Configure CORS explicitly: Access-Control-Allow-Origin, Allow-Methods, Allow-Headers.',
      'Compare storage: in-memory / httpOnly cookie beats localStorage against XSS.',
      'Handle GET /items and POST /login loading, empty, and 401 expiry states.',
    ],
    whereItLives: 'checkout-ui/src/api/client.ts · checkout-api/middleware/cors.go',
    dependencies: ['Axios', 'JWT Bearer', 'CORS'],
    simulation: 'auth',
    bubbleAnim: 'jwt',
    bubbleTitle: 'JWT Interceptor',
    bubbleCaption: 'Every API call carries Bearer token + checks CORS',
    snippets: [
      {
        label: 'Axios Interceptor',
        language: 'ts',
        filePath: 'checkout-ui/src/api/client.ts',
        code: `import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

let accessToken: string | null = null;
export const setAuthToken = (token: string | null) => {
  accessToken = token;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = \`Bearer \${accessToken}\`;
  }
  return config;
});`,
      },
    ],
  },
  {
    id: 8,
    title: 'Clean Code & API Structuring',
    shortTitle: 'Clean Code & API',
    phase: 'Dev & API',
    stageId: 'dev',
    defaultBranch: 'week-05/lecture-02-starter',
    branchHint: 'Real starter branch from Week 5 Lecture 2 guide',
    summary: 'Fix 8 real checkout-api bugs from the Week 5 smell hunt: ownership enforcement, RFC 9457 error shapes, honest status codes, cursor pagination, REST nouns, and code-first Swagger.',
    keyPoints: [
      'Stop Alice checking out Bob’s cart with requireOwner and /me/orders.',
      'Unify 3 conflicting error shapes into RFC 9457 {code, message, details}.',
      'Use DisallowUnknownFields + MaxBytesReader and cursor pagination (LIMIT 21).',
      'Refactor monolithic CreateOrderFromCart by extracting focused helpers like priceLine.',
    ],
    whereItLives: 'checkout-api/handlers/cart.go · docs/swagger.yaml',
    dependencies: ['swag init', 'RFC 9457', 'Cursor Pagination'],
    simulation: 'api',
    bubbleAnim: 'scanner',
    bubbleTitle: '8 API Bugs',
    bubbleCaption: 'Smell hunt: zebra bugs, RFC 9457, Sunset RFC 8594',
    snippets: [
      {
        label: 'RFC 9457 Error',
        language: 'go',
        filePath: 'checkout-api/handlers/errors.go',
        code: `type APIError struct {
    Code    string            \`json:"code"\`
    Message string            \`json:"message"\`
    Details map[string]string \`json:"details,omitempty"\`
}

// Strict decoding catches typo "itemId" and huge bodies
dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
dec.DisallowUnknownFields()`,
      },
      {
        label: 'Cursor Pagination',
        language: 'sql',
        filePath: 'checkout-api/store/items.go',
        code: `-- Fetch LIMIT + 1 (21) to know if next page exists without COUNT(*)
SELECT id, name, price_cents
FROM items
WHERE ($1 = 0 OR id > $1)
ORDER BY id ASC
LIMIT 21;`,
      },
    ],
  },
  {
    id: 9,
    title: 'Pixel Perfect Styling & Testing',
    shortTitle: 'Pixel Perfect UI',
    phase: 'Frontend & UX',
    stageId: 'store',
    defaultBranch: 'week-05/lecture-01-final',
    branchHint: 'Also: week-05/lecture-01-starter..step-5, <name>/pixel-perfect-homework-basic',
    summary: 'Match Figma designs with CSS Grid, Flexbox, BEM/Tailwind, and design tokens — then lock the layout down using Playwright visual regression screenshot diffs.',
    keyPoints: [
      'Use grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)) and box-sizing: border-box.',
      'Compare styling strategies: BEM (.item-card__btn--disabled), CSS Modules, Tailwind, styled-components.',
      'Playwright toHaveScreenshot() detects subtle shifts (like the 774 px diff & "null per share" bug).',
      'Pin baselines inside Docker so fonts match across macOS, Windows, and Linux CI.',
    ],
    whereItLives: 'checkout-ui/tests/visual.spec.ts · src/styles/tokens.css',
    dependencies: ['Playwright', 'CSS Grid', 'BEM / Tailwind', 'Docker'],
    simulation: 'visualdiff',
    bubbleAnim: 'diff',
    bubbleTitle: 'Visual Diff',
    bubbleCaption: 'Compare baseline vs snapshot (maxDiffPixelRatio: 0.002)',
    snippets: [
      {
        label: 'Playwright Visual',
        language: 'ts',
        filePath: 'checkout-ui/tests/visual.spec.ts',
        code: `import { test, expect } from '@playwright/test';

test('store catalog matches Figma baseline', async ({ page }) => {
  await page.goto('/store');
  await expect(page).toHaveScreenshot('store-grid.png', {
    animations: 'disabled',
    caret: 'hide',
    threshold: 0.2,
    maxDiffPixelRatio: 0.002,
  });
});`,
      },
      {
        label: 'Responsive Grid',
        language: 'css',
        filePath: 'checkout-ui/src/styles/grid.css',
        code: `.store-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.5rem;
}
.checkout-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
}`,
      },
    ],
    metricsNote: 'Demo diff caught 774 changed pixels using maxDiffPixelRatio: 0.002.',
  },
  {
    id: 10,
    title: 'Intro into QA Testing & Automation',
    shortTitle: 'QA & Automation',
    phase: 'QA & Perf',
    stageId: 'cicd',
    secondaryStages: ['store'],
    defaultBranch: 'week-06/lecture-01-qa-playwright',
    branchHint: 'Edit to match your GitLab branch for QA Automation',
    summary: 'Separate QA (preventing bugs) from Testing (finding bugs). Write stable Playwright E2E tests using role/test-id locators, pairwise coverage, and Arrange-Act-Assert.',
    keyPoints: [
      'Spot subtle UX mismatches like Daily Rewards showing header count "6" for 1 filtered result.',
      'Pairwise testing compresses 16 exhaustive combinations down to just 5 high-value rows.',
      'Prefer resilient locators: getByRole, getByText, getByTestId over brittle CSS paths.',
      'Triage clearly with Severity (impact) vs Priority (urgency) inside bug reports.',
    ],
    whereItLives: 'checkout-ui/tests/checkout.spec.ts',
    dependencies: ['Playwright', 'Test Pyramid', 'Pairwise Matrix'],
    simulation: 'visualdiff',
    bubbleAnim: 'scanner',
    bubbleTitle: 'Test Pyramid',
    bubbleCaption: 'Unit (fast) → Integration → Playwright E2E',
    snippets: [
      {
        label: 'AAA Playwright Test',
        language: 'ts',
        filePath: 'checkout-ui/tests/checkout.spec.ts',
        code: `test('adds game bundle to cart', async ({ page }) => {
  // Arrange
  await page.goto('/store');
  // Act
  await page.getByRole('button', { name: 'Add Starter Pack' }).click();
  // Assert
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});`,
      },
    ],
  },
  {
    id: 11,
    title: 'API, Integration & Payment Systems Testing',
    shortTitle: 'API & Pay Testing',
    phase: 'QA & Perf',
    stageId: 'checkout',
    secondaryStages: ['cicd'],
    defaultBranch: 'week-06/lecture-02-api-testing',
    branchHint: 'Edit to match your GitLab branch for API Testing',
    summary: 'Verify status, body, headers, and timing across checkout-api using Postman scripts, Chrome DevTools throttling, sandboxes, grey-box DB checks, and webhook.site.',
    keyPoints: [
      'Validate all 4 checks on every call: HTTP status, JSON schema/body, headers, response time.',
      'Real checkout-api bugs caught: 402 stock leak, 409 in-memory key loss, 500 mugs add-to-cart.',
      'Use Stub/Mock/Fake/Sandbox boundaries cleanly when testing payment flows.',
      'Inspect network throttling, request blocking, and Copy as cURL in Chrome DevTools.',
    ],
    whereItLives: 'tests/postman/checkout.collection.json',
    dependencies: ['Postman', 'Chrome DevTools', 'webhook.site'],
    simulation: 'payment',
    bubbleAnim: 'payment',
    bubbleTitle: '4-Point Check',
    bubbleCaption: 'Status · Body · Headers · Latency + DB grey-box check',
    snippets: [
      {
        label: 'Postman Test',
        language: 'js',
        filePath: 'tests/postman/create-order.js',
        code: `pm.test("returns 201 Created within 500ms", function () {
  pm.response.to.have.status(201);
  pm.expect(pm.response.responseTime).to.be.below(500);
});

pm.test("order total is integer cents", function () {
  const json = pm.response.json();
  pm.expect(Number.isInteger(json.total_cents)).to.be.true;
});`,
      },
    ],
  },
  {
    id: 12,
    title: 'Intro To Game QA',
    shortTitle: 'Game QA',
    phase: 'QA & Perf',
    stageId: 'checkout',
    secondaryStages: ['store'],
    defaultBranch: 'week-06/lecture-03-game-qa',
    branchHint: 'Edit to match your GitLab branch for Game QA notes',
    summary: 'Learn how Embedded QA protects live game economies, real-money purchases, and FTUE funnels through Smoke, UI/Art, Halo, Performance, Playtest, and Versioning checks.',
    keyPoints: [
      'Xsolla uses Embedded QA seated right alongside engineering & product squads.',
      'Write 5-part bug reports: Title, Description, Repro Steps, Repro Rate (e.g. 3/3), Expected.',
      'Guard debug/cheat commands so they never ship into live production economies.',
      'Catch FTUE soft-locks early by testing new-player edge paths (e.g. DomiNations case).',
    ],
    whereItLives: 'qa/playbooks/release-smoke-checklist.md',
    dependencies: ['Embedded QA', 'Smoke Tests', 'Repro Rate 3/3'],
    simulation: 'api',
    bubbleAnim: 'scanner',
    bubbleTitle: 'Game QA',
    bubbleCaption: 'Smoke · UI/Art · Halo · Perf · Ad-Hoc · Versioning',
    snippets: [
      {
        label: 'Bug Report Template',
        language: 'markdown',
        filePath: 'qa/bugs/ftue-softlock.md',
        code: `Title: [Store][Checkout] FTUE purchase modal soft-locks after decline
Description: Player cannot close overlay after 402 card decline.
Repro Steps:
1. Create fresh player account
2. Tap Starter Bundle -> Declined test card
3. Tap "Back to Store"
Repro Rate: 3/3 (100%)
Expected: Returns to Store grid with cart items preserved.`,
      },
    ],
  },
  {
    id: 13,
    title: 'Containerisation with Docker + CI/CD',
    shortTitle: 'Docker & CI/CD',
    phase: 'Deploy & Security',
    stageId: 'cicd',
    defaultBranch: 'week-07/lecture-01-docker-gitlab-ci',
    branchHint: 'Edit to match your GitLab branch for Dockerfile & CI',
    summary: 'Package Go services like immutable game cartridges using multi-stage distroless Docker builds (~800MB → ~10MB) and wire GitLab CI stages with commit-SHA tags.',
    keyPoints: [
      'Build static Go binaries (CGO_ENABLED=0) into distroless images for tiny attack surface.',
      'Tag images with $CI_COMMIT_SHA, never mutable :latest tags.',
      'Artifacts act like a USB drive passing compiled outputs between CI stages.',
      'Use depends_on with condition: service_healthy in Docker Compose.',
    ],
    whereItLives: 'Dockerfile · docker-compose.yml · .gitlab-ci.yml',
    dependencies: ['Docker', 'Distroless', 'GitLab CI', 'Compose'],
    simulation: 'cicd',
    bubbleAnim: 'scanner',
    bubbleTitle: 'CI/CD Gate',
    bubbleCaption: 'Build → Scan (gitleaks/Trivy) → Tag $CI_COMMIT_SHA → Deploy',
    snippets: [
      {
        label: 'Dockerfile',
        language: 'dockerfile',
        filePath: 'checkout-api/Dockerfile',
        code: `FROM golang:1.23-alpine AS build
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /checkout-api ./cmd/api

# ~800MB -> ~10MB minimal runtime
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /checkout-api /checkout-api
USER nonroot:nonroot
ENTRYPOINT ["/checkout-api"]`,
      },
      {
        label: '.gitlab-ci.yml',
        language: 'yaml',
        filePath: '.gitlab-ci.yml',
        code: `stages: [test, scan, build, deploy]
build_image:
  stage: build
  script:
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA`,
      },
    ],
    metricsNote: 'Multi-stage distroless shrinks image from ~800 MB to ~10 MB.',
  },
  {
    id: 14,
    title: 'Kubernetes Basics & Deployment',
    shortTitle: 'Kubernetes',
    phase: 'Deploy & Security',
    stageId: 'cicd',
    secondaryStages: ['observability'],
    defaultBranch: 'week-07/lecture-02-k8s-manifests',
    branchHint: 'Edit to match your GitLab branch for K8s YAML',
    summary: 'Run containers reliably across clusters with Deployments, Services, Ingress, ConfigMaps/Secrets, probes, resource limits, and zero-downtime rolling updates.',
    keyPoints: [
      'Control plane (API server, etcd, Scheduler, Controllers) orchestrates Worker kubelets & Pods.',
      'Separate Liveness (alive?), Readiness (ready for traffic?), and Startup probes.',
      'Zero-downtime rollout: maxSurge: 1, maxUnavailable: 0 + kubectl rollout undo.',
      'Debug flow: get pods → describe → logs --previous → get events (watch OOMKilled 137).',
    ],
    whereItLives: 'deploy/k8s/deployment.yaml · service.yaml · ingress.yaml',
    dependencies: ['Kubernetes', 'Ingress', 'Probes', 'Secrets'],
    simulation: 'cicd',
    bubbleAnim: 'scanner',
    bubbleTitle: 'K8s Rollout',
    bubbleCaption: 'Pods + Readiness probe + maxSurge: 1, maxUnavailable: 0',
    snippets: [
      {
        label: 'deployment.yaml',
        language: 'yaml',
        filePath: 'deploy/k8s/deployment.yaml',
        code: `spec:
  replicas: 3
  strategy:
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: checkout-api
          image: registry.gitlab.local/checkout-api:$CI_COMMIT_SHA
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
          livenessProbe:
            httpGet: { path: /healthz, port: 8080 }
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits: { cpu: "500m", memory: "256Mi" }`,
      },
    ],
  },
  {
    id: 15,
    title: 'Product Immersion: Payments',
    shortTitle: 'Xsolla Payments',
    phase: 'Products',
    stageId: 'checkout',
    secondaryStages: ['outcome'],
    defaultBranch: 'week-08/payments-paystation',
    branchHint: 'Edit to match your GitLab branch for Pay Station integration',
    summary: 'See how Xsolla acts as Merchant of Record (MoR) across 200+ geos, 130+ currencies, and 1,000+ methods (FPX, K PLUS, MerPay, Bizum, Swish) with 3-layer Anti-Fraud.',
    keyPoints: [
      'MoR handles global tax, PCI DSS Level 1, SOC1/2, PSD2, chargebacks (0.1% rate, 90% win).',
      'Create Token API returns a short-lived token used by XPayStationWidget.init.',
      'PayRank sorts local payment methods dynamically for best conversion.',
      'Verify webhooks via IP allowlist, rotated keys (up to 5), and SHA-1(rawBody + secret).',
    ],
    whereItLives: 'checkout-api/payments/paystation.go · checkout-ui/PayButton.tsx',
    dependencies: ['Pay Station', 'PayRank', 'Anti-Fraud', 'SHA-1 Webhook'],
    simulation: 'payment',
    bubbleAnim: 'payment',
    bubbleTitle: 'Pay Station',
    bubbleCaption: 'Create Token → Widget → PSP → Signed Webhook (12 retries)',
    snippets: [
      {
        label: 'Widget Init',
        language: 'ts',
        filePath: 'checkout-ui/src/paystation.ts',
        code: `// Token created server-side via Sandbox API
XPayStationWidget.init({
  access_token: orderToken,
  sandbox: true,
  lightbox: { width: '740px', height: '760px' },
});
XPayStationWidget.open();`,
      },
      {
        label: 'Webhook Signature',
        language: 'go',
        filePath: 'checkout-api/payments/webhook.go',
        code: `// Xsolla Pay Station SHA-1 signature check
sum := sha1.Sum(append(rawBody, []byte(projectSecret)...))
expected := hex.EncodeToString(sum[:])
if !hmac.Equal([]byte(expected), []byte(sigHeader)) {
    return ErrInvalidSignature
}`,
      },
    ],
    metricsNote: '200+ geos · 130+ currencies · 1,000+ payment methods · 0.1% chargeback.',
  },
  {
    id: 16,
    title: 'Product Immersion: Login',
    shortTitle: 'Xsolla Login',
    phase: 'Products',
    stageId: 'login',
    defaultBranch: 'week-08/login-jwt-flow',
    branchHint: 'Edit to match your GitLab branch for Xsolla Login',
    summary: 'Explore Xsolla Login powering ~8M logins/day (~250M/mo) with Classic, Passwordless (3-min code), and Social/OAuth 2.0 flows issuing signed JWT wristbands.',
    keyPoints: [
      'Traffic mix: 38% custom ID, 36% device, 22% OAuth 2.0, 3% SSO/social/codes.',
      'Project ID (number) vs Login ID (UUID) — keep environments separated with Shadow projects.',
      'JWT = header.payload.signature (like a festival wristband validated without DB lookups).',
      'Choose integration depth: Widget (fastest), SDK (game engine), or Login API (custom UI).',
    ],
    whereItLives: 'checkout-ui/src/pages/Login.tsx · checkout-api/auth/jwt.go',
    dependencies: ['Xsolla Login', 'OAuth 2.0', 'JWT'],
    simulation: 'auth',
    bubbleAnim: 'jwt',
    bubbleTitle: 'JWT Wristband',
    bubbleCaption: 'header.payload.signature verified via JWKS / secret',
    snippets: [
      {
        label: 'JWT Structure',
        language: 'json',
        filePath: 'decoded-jwt-payload.json',
        code: `{
  "sub": "usr_7f9a21",
  "iss": "https://login.xsolla.com",
  "project_id": 240192,
  "login_id": "a2f6e1c4-0b3d-4c8f-8e33",
  "exp": 1767260400
}`,
      },
    ],
    metricsNote: '~8M logins/day · ~250M/month · 3-min Passwordless TTL.',
  },
  {
    id: 17,
    title: 'Product Immersion: In store Game Station',
    shortTitle: 'In-Game Store (IGS)',
    phase: 'Products',
    stageId: 'store',
    defaultBranch: 'week-08/igs-catalog',
    branchHint: 'Edit to match your GitLab branch for IGS / Web Shop',
    summary: 'See how IGS handles 20M+ orders/month ($1B+ in 2025) across 600+ game partners with catalog limits, LiveOps chains, Tyk gateway, MySQL ProxySQL, Redis, and RabbitMQ.',
    keyPoints: [
      'Stack: Client → Cloudflare → nginx → Tyk → IGS (PHP+Go) → MySQL/Redis/RabbitMQ.',
      'LiveOps engine drives discounts, promo codes, reward chains, and upsell bundles.',
      'Real-time updates via WebSocket (5 min) then 3s polling; webhook retries 2×5m, 7×15m, 10×60m.',
      'Web Shop economics: ~$9 kept per $10 purchase vs $7 on traditional app stores.',
    ],
    whereItLives: 'checkout-ui/src/pages/Store.tsx · catalog-service/',
    dependencies: ['Tyk Gateway', 'Cloudflare', 'ProxySQL', 'Redis', 'RabbitMQ'],
    simulation: 'queue',
    bubbleAnim: 'queue',
    bubbleTitle: 'IGS Architecture',
    bubbleCaption: 'Cloudflare → Tyk → IGS → MySQL/Redis/RabbitMQ',
    snippets: [
      {
        label: 'IGS Webhook Retry',
        language: 'text',
        filePath: 'docs/igs-delivery-schedule.txt',
        code: `Webhook SLA: answer HTTP 200 within 3s
Retry backoff schedule:
  - 2 attempts every 5 minutes
  - 7 attempts every 15 minutes
  - 10 attempts every 60 minutes`,
      },
    ],
    metricsNote: '600+ partners · 20M+ orders/mo · $1B+ GMV (2025).',
  },
  {
    id: 18,
    title: 'Product Immersion: XPN + BAP',
    shortTitle: 'XPN + BAP',
    phase: 'Products',
    stageId: 'store',
    secondaryStages: ['observability'],
    defaultBranch: 'week-08/xpn-bap-notes',
    branchHint: 'Edit to match your GitLab branch for XPN & BAP notes',
    summary: 'Connect Xsolla Partner Network (XPN) creator/affiliate campaigns and the Business Account Portal (BAP) where publishers configure projects, SKUs, promos, and payouts.',
    keyPoints: [
      'BAP (evolving from Publisher Account) manages catalog items, webhooks, and tax settings.',
      'XPN tracks partner promo codes and attribution from campaign clicks into checkout.',
      'Clean analytics naming links partner campaigns: xpn_campaign_add_promo_code_click.',
      'Sandbox vs Live separation keeps QA purchases out of real revenue dashboards.',
    ],
    whereItLives: 'bap-config/project-settings.json · checkout-ui/PromoField.tsx',
    dependencies: ['BAP', 'XPN', 'Promo Attribution'],
    simulation: 'analytics',
    bubbleAnim: 'funnel',
    bubbleTitle: 'XPN + BAP',
    bubbleCaption: 'Partner promo click → BAP SKU config → attributed checkout',
    snippets: [
      {
        label: 'Event Example',
        language: 'ts',
        filePath: 'checkout-ui/src/analytics/xpn.ts',
        code: `trackEvent('xpn_campaign_add_promo_code_click', {
  project_id: 240192,
  campaign_id: 'creator_launch_q2',
  currency: 'USD',
});`,
      },
    ],
  },
  {
    id: 19,
    title: 'Observability intro(datadog)',
    shortTitle: 'Datadog Intro',
    phase: 'Observability & Resilience',
    stageId: 'observability',
    secondaryStages: ['outcome'],
    defaultBranch: 'week-09/observability-datadog',
    branchHint: 'Edit to match your GitLab branch for Datadog demo-project',
    summary: 'Monitoring tells you WHEN something broke; Observability tells you WHY using the 3 pillars: structured JSON Logs, Metrics (RED), and distributed Traces — watching p99, not average.',
    keyPoints: [
      'Average hides pain: 9×100ms + 1×10s = avg 1,090ms vs p99 10,000ms.',
      'Instrument /healthz, /metrics, /slow, /error, /cpu, and /checkout endpoints.',
      'Datadog query tracks demo_app.student_app_http_request_* with 1000 * query1 for ms.',
      'Use Go slog for structured JSON logs carrying trace_id so logs jump straight to traces.',
    ],
    whereItLives: 'demo-project/internal/metrics/datadog.go · handlers/health.go',
    dependencies: ['Datadog', 'slog JSON', 'RED Method', 'Prometheus'],
    simulation: 'datadog',
    bubbleAnim: 'trace',
    bubbleTitle: 'Datadog',
    bubbleCaption: 'Metrics · P99/P95/CPU · Traces · 3 Active Alerts',
    snippets: [
      {
        label: 'Datadog Query',
        language: 'text',
        filePath: 'datadog/checkout-p99.query',
        code: `avg:demo_app.student_app_http_request_duration_seconds.p99{service:checkout-api} * 1000
sum:demo_app.student_app_http_request_total{status:5xx}.as_rate()
# Watch p99 (tail) instead of average latency!`,
      },
      {
        label: 'Go slog',
        language: 'go',
        filePath: 'demo-project/main.go',
        code: `logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
logger.Info("checkout_completed",
    "order_id", order.ID,
    "trace_id", traceID,
    "duration_ms", elapsed.Milliseconds(),
)`,
      },
    ],
    metricsNote: '9×100ms + 1×10s = avg 1,090ms vs p99 10,000ms.',
  },
  {
    id: 20,
    title: 'OpenTelemetry and Monitoring',
    shortTitle: 'OpenTelemetry',
    phase: 'Observability & Resilience',
    stageId: 'observability',
    defaultBranch: 'week-09/otel-collector',
    branchHint: 'Edit to match your GitLab branch for OTel instrumentation',
    summary: 'Follow the 4 stops — Instrument → Collect → Store → Analyze — turning N×M vendor wiring into N+M with the OTel Collector, W3C traceparent headers, and CPU profiles.',
    keyPoints: [
      'Collector pipeline: receivers → processors (memory_limiter, batch) → exporters.',
      'OTLP transports on gRPC :4317 and HTTP :4318; tag with UST (service, env, version).',
      '4th signal — Continuous Profiles (flame graphs) caught regexp.MustCompile burning 34% CPU.',
      '99.9% SLO gives 43 min/month error budget; page on 14× burn rate over 5-min windows.',
    ],
    whereItLives: 'otel/collector-config.yaml · internal/telemetry/otel.go',
    dependencies: ['OpenTelemetry', 'OTLP :4317', 'W3C traceparent', 'Bits AI'],
    simulation: 'datadog',
    bubbleAnim: 'trace',
    bubbleTitle: 'OTel Trace',
    bubbleCaption: 'W3C traceparent propagates across HTTP + RabbitMQ',
    snippets: [
      {
        label: 'collector-config.yaml',
        language: 'yaml',
        filePath: 'otel/collector-config.yaml',
        code: `receivers:
  otlp:
    protocols:
      grpc: { endpoint: 0.0.0.0:4317 }
      http: { endpoint: 0.0.0.0:4318 }
processors:
  memory_limiter: { check_interval: 1s, limit_mib: 512 }
  batch: {}
exporters:
  datadog: { api: { site: us5.datadoghq.com } }
service:
  pipelines:
    traces: { receivers: [otlp], processors: [memory_limiter, batch], exporters: [datadog] }`,
      },
    ],
    metricsNote: '99.9% SLO = 43.8m/mo budget · flame graph caught 34% CPU regexp bug.',
  },
  {
    id: 21,
    title: 'Building Resilient System',
    shortTitle: 'Resilient Systems',
    phase: 'Observability & Resilience',
    stageId: 'outcome',
    secondaryStages: ['observability'],
    defaultBranch: 'week-10/resilience-go-patterns',
    branchHint: 'Edit to match your GitLab branch for Resilience homework',
    summary: 'Expect failure during flash sales. Combine 6 Go patterns: pgxpool, context.WithTimeout, Retry + Exponential Backoff + Jitter, Circuit Breaker, Panic Recover, and Graceful Shutdown.',
    keyPoints: [
      'Flash-sale threats: thundering herd, bots, hot keys, refresh storms, shared PSP bottleneck.',
      'Before vs After chaos: DB restart (self-recovers), blip (0 errors), freeze (fails fast), flaky pay (~10% → ~0.1%).',
      'Always wrap errors with %w, defer tx.Rollback(ctx), and use signal.NotifyContext (SIGTERM).',
      'Remember log.Fatal skips defers — never call it inside request paths.',
    ],
    whereItLives: 'checkout-api/resilience/breaker.go · retry.go · main.go',
    dependencies: ['pgxpool', 'gobreaker', 'context.WithTimeout', 'k6 Chaos'],
    simulation: 'circuit',
    bubbleAnim: 'circuit',
    bubbleTitle: 'Circuit Breaker',
    bubbleCaption: 'Closed → Open (fast-fail) → Half-Open probe',
    snippets: [
      {
        label: 'Retry + Jitter',
        language: 'go',
        filePath: 'checkout-api/resilience/retry.go',
        code: `func retryWithJitter(ctx context.Context, base time.Duration, fn func() error) error {
    var err error
    for attempt := 0; attempt < 3; attempt++ {
        if err = fn(); err == nil {
            return nil
        }
        wait := time.Duration(rand.Int63n(int64(base << attempt)))
        select {
        case <-ctx.Done():
            return ctx.Err()
        case <-time.After(wait):
        }
    }
    return err
}`,
      },
      {
        label: 'Graceful Shutdown',
        language: 'go',
        filePath: 'checkout-api/main.go',
        code: `ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
<-ctx.Done()

shutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
defer cancel()
_ = srv.Shutdown(shutdownCtx)
pool.Close()`,
      },
    ],
    metricsNote: '99.99% = 4.4 min/mo downtime · Flaky payment 10% → 0.1%.',
  },
  {
    id: 22,
    title: 'Application Security',
    shortTitle: 'AppSec Lab',
    phase: 'Deploy & Security',
    stageId: 'cicd',
    secondaryStages: ['dev', 'login'],
    defaultBranch: 'week-10/appsec-hardening',
    branchHint: 'Edit to match your GitLab branch for AppSec Lab',
    summary: 'Harden the full stack against OWASP Top 10:2025, command injection, forged JWTs, the Axios plain-crypto-js supply-chain attack, and LLM/prompt-injection threats.',
    keyPoints: [
      'Run CI scanners on every MR: gitleaks (secrets), govulncheck (Go CVEs), Trivy (containers).',
      'Defend supply chain: commit lockfiles, run npm ci, set ignore-scripts=true, scan hidden Unicode.',
      'Fail fast if JWT secret len < 32; disable Swagger & DB superuser in production.',
      'XsollaBot LLM risks: poisoned review triggering refund(9001, 999), EchoLeak via localStorage.',
    ],
    whereItLives: '.gitlab-ci.yml · .npmrc · checkout-api/middleware/security.go',
    dependencies: ['gitleaks', 'govulncheck', 'Trivy', 'OWASP 2025'],
    simulation: 'cicd',
    bubbleAnim: 'scanner',
    bubbleTitle: 'Security Gate',
    bubbleCaption: 'gitleaks · govulncheck · Trivy · Supply-chain guard',
    snippets: [
      {
        label: 'Security CI Jobs',
        language: 'yaml',
        filePath: '.gitlab-ci.yml',
        code: `security_scan:
  stage: scan
  script:
    - gitleaks detect --source . --verbose
    - govulncheck ./...
    - trivy image --exit-code 1 --severity HIGH,CRITICAL $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    - npm ci --ignore-scripts`,
      },
      {
        label: 'JWT Secret Guard',
        language: 'go',
        filePath: 'checkout-api/config/config.go',
        code: `jwtSecret := os.Getenv("JWT_SECRET")
if len(jwtSecret) < 32 {
    return Config{}, errors.New("JWT_SECRET must be at least 32 characters")
}`,
      },
    ],
  },
  {
    id: 23,
    title: 'Asynchronous Processing and Queue',
    shortTitle: 'Async & Queues',
    phase: 'Distributed & Async',
    stageId: 'cart',
    secondaryStages: ['checkout', 'outcome'],
    defaultBranch: 'week-11/lecture-01-starter-demo',
    branchHint: 'Real starter branch from Week 11 Lecture 1 PDF',
    summary: 'Break the synchronous trap (1.2s → 220ms response) by handing slow email, analytics, and fulfillment work to RabbitMQ exchanges, durable queues, competing workers, and DLQs.',
    keyPoints: [
      'Choose Direct, Fanout, or Topic exchanges; inspect queues live in RabbitMQ UI (:15672).',
      'At-least-once delivery + idempotent consumers (processed_messages ON CONFLICT DO NOTHING).',
      'Route poison messages safely via Nack(false, false) to a Dead-Letter Queue (DLQ).',
      'Use Transactional Outbox so DB commit and event publication never drift apart.',
    ],
    whereItLives: 'checkout-api/queue/rabbitmq.go · worker/consumer.go',
    dependencies: ['RabbitMQ', 'DLQ / DLX', 'Transactional Outbox'],
    simulation: 'queue',
    bubbleAnim: 'queue',
    bubbleTitle: 'RabbitMQ Queue',
    bubbleCaption: 'Exchange → Queue → Workers (Ack / DLQ)',
    snippets: [
      {
        label: 'Outbox SQL',
        language: 'sql',
        filePath: 'checkout-api/store/outbox.sql',
        code: `BEGIN;
  INSERT INTO orders (id, user_id, status) VALUES ($1, $2, 'PAID');
  INSERT INTO outbox_events (id, topic, payload, status)
    VALUES ($3, 'order.paid', $4, 'pending');
COMMIT;`,
      },
      {
        label: 'Worker Ack / DLQ',
        language: 'go',
        filePath: 'worker/consumer.go',
        code: `if err := processMessage(ctx, msg.Body); err != nil {
    if isTransient(err) {
        _ = msg.Nack(false, true)  // requeue for retry
    } else {
        _ = msg.Nack(false, false) // send to DLQ
    }
    return
}
_ = msg.Ack(false)`,
      },
    ],
    metricsNote: 'Sync 1.2s → Async 220ms response · demo 3s → 1s.',
  },
  {
    id: 24,
    title: 'Distributed Design and Webhooks',
    shortTitle: 'Webhooks & Dist.',
    phase: 'Distributed & Async',
    stageId: 'cart',
    secondaryStages: ['checkout', 'outcome'],
    defaultBranch: 'week-11/lecture-02-starter',
    branchHint: 'Real starter branch from Week 11 Lecture 2 PDF',
    summary: 'Coordinate loosely coupled services across networks without distributed ACID. Follow the mantra "queues inside, webhooks across" and enforce the 4 webhook rules.',
    keyPoints: [
      '4 Webhook Rules: expect duplicates, expect any order, store then reply 200 fast, verify HMAC-SHA256.',
      'Reject stale replays using timestamp validation (5-minute replay window in Verifier.Verify).',
      'Inspect live deliveries and trigger duplicate/out-of-order replays via /webhook-dashboard.',
      'Partial failure is normal — request or reply can be lost independently.',
    ],
    whereItLives: 'checkout-api/handlers/webhooks.go · webhook-dashboard/',
    dependencies: ['webhook-dashboard', 'HMAC-SHA256', 'POST /webhooks/payments'],
    simulation: 'webhook',
    bubbleAnim: 'webhook',
    bubbleTitle: 'webhook',
    bubbleCaption: 'Client ⇄ Server dashed async call — click to expand!',
    snippets: [
      {
        label: 'HandlePaymentWebhook',
        language: 'go',
        filePath: 'checkout-api/handlers/webhooks.go',
        code: `func (h *Handler) HandlePaymentWebhook(w http.ResponseWriter, r *http.Request) {
    raw, _ := io.ReadAll(io.LimitReader(r.Body, 1<<20))
    if err := h.verifier.Verify(r.Header, raw, time.Now()); err != nil {
        writeError(w, 401, "INVALID_SIGNATURE", "webhook signature rejected")
        return
    }
    var evt PaymentEvent
    _ = json.Unmarshal(raw, &evt)
    // Idempotent transition + reply 200 fast
    if err := h.store.PayOrder(r.Context(), evt.EventID, evt.OrderID); err != nil {
        writeError(w, 500, "STORE_ERROR", "retry later")
        return
    }
    w.WriteHeader(http.StatusOK)
}`,
      },
      {
        label: 'HMAC Verifier',
        language: 'go',
        filePath: 'checkout-api/webhooks/verifier.go',
        code: `if math.Abs(now.Sub(ts).Seconds()) > 300 {
    return ErrTimestampExpired // 5-minute replay window
}
mac := hmac.New(sha256.New, v.secret)
mac.Write([]byte(tsStr + "."))
mac.Write(rawBody)
if !hmac.Equal(mac.Sum(nil), sigBytes) {
    return ErrBadHMAC
}`,
      },
    ],
  },
  {
    id: 25,
    title: 'AI Tools in Xsolla; AI-Assisted Coding',
    shortTitle: 'AI Tools @ Xsolla',
    phase: 'AI & Analytics',
    stageId: 'dev',
    defaultBranch: 'week-12/ai-workflow-evals',
    branchHint: 'Edit to match your GitLab branch for AI coding notes',
    summary: 'Move cleanly along Rules → ML → LLM → Agent using 6 building blocks (Context, RAG, Tools/MCP, Structured Output, Tracing/Guardrails, Evals) while preventing compounding errors.',
    keyPoints: [
      'Compounding error math: 100 chained steps at 99% accuracy = only 37% end-to-end success!',
      'Enforce 4 access controls: Okta SSO, delegated perms, RBAC, and human-in-the-loop writes.',
      'Score quality with 3 eval tiers: deterministic code checks, LLM-as-judge, human review.',
      'Cap agent loops (e.g. 12-turn & 6-hop limits) inside isolated sandboxes (Slack + Modal + noVNC).',
    ],
    whereItLives: 'tools/agent-evals/ · AGENTS.md',
    dependencies: ['MCP', 'RAG', 'Evals', 'Okta SSO', 'HITL'],
    simulation: 'ai',
    bubbleAnim: 'circuit',
    bubbleTitle: 'Agent Guardrails',
    bubbleCaption: 'Context · Tools/MCP · 12-turn limit · Evals',
    snippets: [
      {
        label: 'Agent Loop Cap',
        language: 'ts',
        filePath: 'tools/agent-evals/runner.ts',
        code: `const MAX_TURNS = 12;
for (let turn = 0; turn < MAX_TURNS; turn++) {
  const step = await runAgentStep(ctx);
  if (step.requiresWrite) {
    await waitForHumanApproval(step); // HITL gate
  }
  if (step.done) return evaluateOutput(step.output);
}
throw new Error('Agent exceeded 12-turn safety limit');`,
      },
    ],
    metricsNote: '100 steps × 99% accuracy = 37% reliability without guardrails.',
  },
  {
    id: 26,
    title: 'Non Functional Testing-Performance Testing',
    shortTitle: 'Perf Testing (k6)',
    phase: 'QA & Perf',
    stageId: 'observability',
    secondaryStages: ['cicd'],
    defaultBranch: 'week-12/perf-k6-lighthouse',
    branchHint: 'Edit to match your GitLab branch for k6 load scripts',
    summary: 'Test how the system behaves under pressure using ISO/IEC 25010 disciplines: Lighthouse ("empty coffee shop") plus k6 Load, Stress, Spike, Soak, and Scalability tests ("morning rush").',
    keyPoints: [
      'Average lies: 19×3m + 1×15m = 3.6m avg, while p95 customers wait 15m!',
      'QuickPizza Lighthouse baseline: FCP/LCP 2.5s, Performance score 68.',
      'k6 morning rush: 50 → 200 VUs pushed p95 95.99ms → 245.72ms at 453.89 req/s (0% error).',
      'Watch downstream bottlenecks (DB pool, Redis, PSP) alongside API CPU.',
    ],
    whereItLives: 'tests/k6/checkout-load.js',
    dependencies: ['k6', 'Lighthouse', 'ISO/IEC 25010'],
    simulation: 'datadog',
    bubbleAnim: 'trace',
    bubbleTitle: 'k6 Load Test',
    bubbleCaption: '50 → 200 VUs · 453.89 req/s · p95 245.72ms',
    snippets: [
      {
        label: 'k6 Script',
        language: 'js',
        filePath: 'tests/k6/checkout-load.js',
        code: `import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 200 },
  ],
  thresholds: { http_req_duration: ['p(95)<300'], http_req_failed: ['rate<0.01'] },
};

export default function () {
  const res = http.get('https://checkout.lab/items');
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}`,
      },
    ],
    metricsNote: '50→200 VUs · p95 95.99ms→245.72ms · 453.89 req/s · 0% errors.',
  },
  {
    id: 27,
    title: 'Product Analytics',
    shortTitle: 'Product Analytics',
    phase: 'AI & Analytics',
    stageId: 'observability',
    secondaryStages: ['checkout', 'outcome'],
    defaultBranch: 'week-13/product-analytics-events',
    branchHint: 'Edit to match your GitLab branch for event tracking',
    summary: 'Turn player clicks into reliable funnel insights across the 5-step lifecycle: Event Capture → Operational DB → ETL → BigQuery → Looker — avoiding messy duplicate names.',
    keyPoints: [
      'Use Xsolla taxonomy: {product}_{page/element}_{cta/misc}_{action}.',
      'Clean funnel beats messy casing/typos (checkout_started vs Checkout_Started vs chekout_started).',
      'Real investigations: #1 Brazil PSP_TIMEOUT drop-off, #2 mobile 8.2s slow load.',
      'Watch 4 workshop bugs: Phantom Drop, Missing Puzzle Piece, Double Record, UTM Stitching.',
    ],
    whereItLives: 'checkout-ui/src/analytics/events.ts · etl/bigquery-funnel.sql',
    dependencies: ['BigQuery', 'Looker', 'ETL', 'UTM Stitching'],
    simulation: 'analytics',
    bubbleAnim: 'funnel',
    bubbleTitle: 'Analytics Funnel',
    bubbleCaption: 'Compare clean taxonomy vs broken typo events',
    snippets: [
      {
        label: 'Event Naming',
        language: 'ts',
        filePath: 'checkout-ui/src/analytics/events.ts',
        code: `// Taxonomy: {product}_{page/element}_{cta/misc}_{action}
track('paystation_cart_checkout_click', { cart_items: 2, total_cents: 1998 });
track('paystation_payment_card_submit', { method: 'card', country: 'BR' });
track('paystation_payment_result_view', { status: 'succeeded' });`,
      },
    ],
    metricsNote: 'Funnel findings: Brazil PSP_TIMEOUT & mobile 8.2s load time.',
  },
  {
    id: 28,
    title: 'AI-Assisted Testing & Test Automation with Claude Code',
    shortTitle: 'AI Testing (Claude)',
    phase: 'AI & Analytics',
    stageId: 'dev',
    secondaryStages: ['cicd'],
    defaultBranch: 'week-13/ai-playwright-agents',
    branchHint: 'Edit to match your GitLab branch for AI test automation',
    summary: 'Combine Playwright Test Agents (Planner, Generator, Healer) + Playwright MCP/CLI with human regression review and security scanning — because AI-written code still carries risk.',
    keyPoints: [
      'Three Playwright agent roles: Planner (flows), Generator (specs), Healer (broken locators).',
      'Never outsource regression scoping blindly — AI misses cross-service business invariants.',
      'Security audit reminder: AI code samples measured 62% pass rate, 18% XSS, 13% log injection.',
      'Always pair generated tests with gitleaks, CodeQL/govulncheck, and human MR review.',
    ],
    whereItLives: 'checkout-ui/tests/agents/ · AGENTS.md · .gitlab-ci.yml',
    dependencies: ['Claude Code', 'Playwright MCP', 'Planner/Generator/Healer'],
    simulation: 'ai',
    bubbleAnim: 'scanner',
    bubbleTitle: 'AI Test Agents',
    bubbleCaption: 'Planner → Generator → Healer + Security Audit',
    snippets: [
      {
        label: 'AGENTS.md Guard',
        language: 'markdown',
        filePath: 'AGENTS.md',
        code: `## Testing Rules for AI Agents
- Always use getByRole / getByTestId locators.
- Never disable TLS checks or hardcode test tokens.
- Verify idempotency & 403 ownership on every API spec.
- Run \`npm run test:e2e\` and \`npm run scan:hidden\` before commit.`,
      },
    ],
    metricsNote: 'AppSec check: 62% pass · 18% XSS · 13% log injection on raw AI output.',
  },
];

export function getLectureById(id: number): LectureItem {
  return LECTURES.find((l) => l.id === id) ?? LECTURES[0];
}

export function getLecturesForStage(stageId: string): LectureItem[] {
  return LECTURES.filter(
    (l) => l.stageId === stageId || (l.secondaryStages && l.secondaryStages.includes(stageId as LectureItem['stageId']))
  );
}
