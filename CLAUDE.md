@AGENTS.md

# Codebase Knowledge Graph (check this first)

- **For context gathering, look in `graphify-out/` before grepping or reading files.** It holds a prebuilt knowledge graph of the codebase (`src/`, `supabase/`, `public/`), so you can answer "what calls X", "how does Y connect", and architecture questions without opening many files. This saves tokens.
  - `graphify-out/graph.json` — nodes (functions, components, SQL objects) and edges (calls, imports, contains) with `source_file` and `source_location`.
  - `graphify-out/GRAPH_REPORT.md` — god nodes, community clusters, surprising connections.
  - Query it with `graphify query "<question>"` (the `/graphify` skill) instead of rebuilding.
- **It can be stale.** The graph is a snapshot; verify a specific file/function still exists before acting on it. Rebuild after significant changes with `/graphify src supabase public`.

# Supabase

- **Project name:** Craffe
- **Project ID (ref):** `rdfdoyqueynwddswgbwk`
- **Project URL:** https://rdfdoyqueynwddswgbwk.supabase.co
- **MCP server:** `Craffe-Supabase-MCP` (configured locally for this project). Use its tools for all Supabase interactions. It is account-scoped, so it reaches both prod and staging; always pass the right `project_id`.
- **Staging:** project "Craffe Staging", ref `dyqmhdskjaxhcamitmrg`, https://dyqmhdskjaxhcamitmrg.supabase.co (same org and region). See **Environments & Deploys** below.
- **Migrations:** apply new ones to staging first, verify, then prod. Apply them one `apply_migration` call at a time: the tool versions migrations by the current second, so parallel calls collide on `schema_migrations_pkey`.

# Environments & Deploys

One Vercel project, two environments, two Supabase projects. There is no separate staging Vercel project.

| | Production | Staging (Vercel Preview) |
|---|---|---|
| Git branch | `main` | `staging` (every other branch also deploys as a Preview) |
| URL | https://craffecoffee.lanceamiel.site | https://craffecoffee-staging.lanceamiel.site |
| Supabase | Craffe `rdfdoyqueynwddswgbwk` | Craffe Staging `dyqmhdskjaxhcamitmrg` |
| Keep-warm (free-tier auto-pause) | Vercel cron in `vercel.json` | `.github/workflows/staging-keep-warm.yml` |

- **Vercel project:** `craffe-coffee` (`prj_tlo0aT2E2XExNTWL3rKFsPFw4NzI`), team Projects / `projects-8cf9` (`team_sjowOqLfvntpeX9wlvEQyQZT`). Deploys from GitHub `Zzziir/coffee-ordering-system`.
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` exist twice: Production-scoped (prod Supabase) and Preview-scoped (staging Supabase). The AI keys are shared. Never point Preview at prod.
- **Shipping:** push or merge to `staging` to test on the staging URL; merge to `main` to ship to prod. If a push lands on a commit `main` already deployed, Vercel skips the Preview build. Trigger one with `POST /v13/deployments` and `gitSource { type: "github", org: "Zzziir", repo: "coffee-ordering-system", ref: "staging" }`.
- **Deployment protection is off** project-wide, so the staging URL and every Preview URL are public (they only ever reach staging data). Hobby has no per-domain setting.
- **Keep-warm:** Vercel crons only run on production, so staging is kept awake by the GitHub Actions job instead. GitHub disables scheduled workflows in public repos after 60 days without commits; re-enable it in the Actions tab if staging pauses.
- **Staging data:** same schema and menu as prod, no real customers or orders. Staff accounts mirror prod's roster (2 baristas, 2 owners) with one shared staging-only password, `STAGING_STAFF_PASSWORD` in `.env.staging`.
- **Local env files (gitignored):** `.env.local` points at prod; `.env.staging` holds the staging Supabase values and staff password. Copy its three Supabase lines into `.env.local` to run locally against staging.
- **Vercel access:** the `vercel` MCP is signed into a different account and gets 403 on this team. Use the CLI as `npx -y vercel@latest ...` (the saved login is the owning personal account), e.g. `npx -y vercel@latest api "/v9/projects/<id>?teamId=<team>"`.

# Menu Item Photos

- **Mock product photos** live in `public/menu/` and are placeholders, not final photography. Current mocks (JPEG, local static files): `americano.jpg`, `flat-white.jpg`, `caramel-macchiato.jpg`, `mocha.jpg`.
- The `menu_items.image` column for those four rows points at the local paths (e.g. `/menu/americano.jpg`); every other item has `image = null` and shows the warm branded placeholder from `ItemThumb`.
- Real photography is meant to be uploaded from the admin menu editor into the `menu` storage bucket (see `supabase/migrations/0006_menu_images.sql`), which sets `image` to a public storage URL. Swapping a mock for a real photo is just updating that row's `image`.

# Developer Best Practices

- **YAGNI (You Aren't Gonna Need It)** — Build only what the current requirement needs. Don't add speculative abstractions, config options, or generality for hypothetical future cases.
- **DRY (Don't Repeat Yourself)** — Factor out genuine duplication into shared functions, components, or constants. But don't over-abstract: two similar-looking snippets that change for different reasons should stay separate.
- **KISS** — Prefer the simplest solution that works. Readability over cleverness.
- Match the surrounding code's conventions, naming, and idioms.

# Design & Architecture

- **SOLID** — Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion.
- **Separation of Concerns** — Keep distinct responsibilities in distinct modules (UI vs. business logic vs. data access).
- **Composition over inheritance** — Favor combining small pieces over deep class hierarchies.
- **Law of Demeter** — An object should only talk to its immediate collaborators, not reach through them.
- **Principle of Least Astonishment** — Code should behave the way a reader expects.
- **Loose coupling, high cohesion** — Minimize dependencies between modules; keep related things together.
- **Fail fast** — Surface errors early and loudly rather than silently continuing.

# Design Skills

- **When designing or building any frontend/UI, use the design skills.** Invoke them via the Skill tool for interface work (pages, components, layout, styling, motion, UX review):
  - **`emil-design-eng`** — Emil Kowalski's philosophy on UI polish, component design, animation decisions, and the invisible details that make software feel great.
  - **`impeccable`** — designing, redesigning, critiquing, and polishing interfaces: visual hierarchy, spacing, typography, color, motion, accessibility, and reusable design systems.
  - **`design-taste-frontend`** ("Taste") — anti-slop frontend design for landing pages, portfolios, and redesigns that don't look templated.
  - **`ui-ux-pro-max`** — searchable UI/UX reference data (styles, product palettes, font pairings, UX guidelines, icons, chart types, stack-specific guidance). Use it alongside the three above to ground design decisions, not as a replacement for them. Craffé's existing brand tokens win over any palette or font it suggests.

# Mobile Interaction Rules

Craffé is a web app installed to the home screen, not a native app, so "native" means the browser's own primitives. Nothing custom unless the user asks.

- **Navigation:** real routes, so the system back swipe and back button work. Tab switches (the `MobileTabBar`) don't animate. Going one level deeper or back up slides the page body: use `StackLink direction="push" | "pop"`, or call `startStackTransition("push")` right before `router.push`/`replace`, and put `data-stack-page` on the page's `<main>` (see `src/components/stack-navigation.tsx`). Never animate the browser's own back/forward; iOS already does.
- **Don't use React's `<ViewTransition>` or `Link transitionTypes`** for page slides. On Next 16.3 they never fire on pages with client components; `stack-navigation` drives `document.startViewTransition` directly instead.
- **Sheets and dialogs:** use `Sheet` (`src/components/sheet.tsx`, built on `<dialog>`) or `ConfirmDialog`. Never a hand-rolled `fixed inset-0` overlay or a `document.body.style.overflow` lock (`html:has(dialog:modal)` locks scroll globally). `placement`: `bottom`, `responsive` (bottom sheet on phones, centred from `sm`) or `center`. Bottom sheets get a grabber. A choice the user must make: `swipeToClose={false}` and a no-op `onClose`. Effects that must show above the dialog (confetti) go in `decoration`, since an open dialog sits above everything else.
- **Press feedback on touch-down:** every tappable element carries a press class: `pressable` (buttons, cards: scale 0.97), `tap-dim` (text links, list rows: dim) or the existing `lift-card`/`queue-action`. `PressFeedback` in the root layout sets `[data-pressed]` on pointerdown; new press styles must key off `:active` and `[data-pressed]`. Actions still fire on lift.
- **44px minimum hit area:** anything smaller than 44×44 gets `tap-44`, which grows an invisible `::after` without changing the look. It makes the element `position: relative`, so watch for absolutely positioned children anchored to an outer ancestor.
- **Drags follow the finger** one to one, rubber-band past a boundary, and dismiss on distance (25% of height) or a flick (above 0.4 px/ms). `Sheet` does this; reuse it rather than writing new gesture code.
- **Haptics only when something actually happened** (item added, order placed, change saved and confirmed by the server). Call `haptic(kind)` from `src/lib/haptics.ts`, where every pattern lives; never call `navigator.vibrate` directly, and never buzz on plain taps, navigation or opening sheets. Android only: iPhone Safari has no vibration API.
- **Dimming:** backdrops use the `scrim` colour (`bg-scrim/40`), never `ink`, which turns light in dark mode.

# UI Data & Performance Patterns

- **Optimistic UI** for toggles and quick status changes: `useOptimistic` + `startTransition`, set the optimistic value inside the transition, `toast.error` on failure (React drops the optimistic value on its own). Examples: `StatusControl`, `MemberRow`, the menu sold-out switch. Don't make forms optimistic when the server validates and then redirects, a password is handed to someone, figures are computed server-side, or money is involved.
- **Caching rarely-changing reads:** `unstable_cache` with a tag and `revalidate`, using `supabaseAdmin()` inside (no cookies in a cache), returning JSON-safe values (no `Date` objects). Expire it with `updateTag(tag)` from the Server Actions that write it; `updateTag` throws anywhere else, including route handlers. See `getMenu` and `listEvents`.
- **Images:** `next/image` lazy-loads by default. The first big image on screen gets `loading="eager"` with `fetchPriority="high"`; `priority` is deprecated in Next 16. Every image sits in a fixed-shape box (`aspect-*`/`size-*`) or carries its file's real `width`/`height`, so nothing shifts on load.
- **Branch-dependent rendering:** the chosen branch is mirrored into the `craffe-branch` cookie (`BRANCH_COOKIE`), so server components can render for it on the first paint. Read it, with a `?b=` QR param taking precedence, rather than filtering only after the cart hydrates; that reflow is what made the menu jump.
- **Indexes:** a column the app filters, sorts or searches on needs an index when the table can grow. Small catalog tables (menu, staff) are fine without.

# Verifying UI Changes

- Build (`npm run build`) and run the production server locally (`node node_modules/next/dist/bin/next start --port 3123`), then drive it with playwright-core in headless Chrome (`channel: "chrome"`, `isMobile`/`hasTouch` for phone checks). Check 390px and 1440px for console errors, sideways scroll and layout shift.
- `.env.local` points at prod: reading is fine, but never place orders or submit forms from a local test.
- A leftover local server shows up as `next-server`, which `pkill -f "next start"` misses. Kill by port: `lsof -t -iTCP:3123 -sTCP:LISTEN | xargs kill`, or stale chunks return 500s.
- On deployed sites, a test waiting for `networkidle` can time out: the router's prefetch of a signed-out `/account` gets an HTML body it never reads. Wait for `load` instead.

# Code Quality

- **Boy Scout Rule** — Leave code cleaner than you found it.
- **Single Level of Abstraction** — A function should operate at one level of detail.
- **Meaningful names** — Names should reveal intent; avoid abbreviations and magic numbers.
- **Small functions, small files** — Easier to test, reason about, and reuse.
- **Guard clauses / early returns** — Reduce nesting.
- **Avoid premature optimization** — Measure before optimizing (complements YAGNI).

# Testing

- **Test pyramid** — Many unit tests, fewer integration tests, fewest E2E tests.
- **AAA (Arrange-Act-Assert)** — Structure tests in these three clear phases.
- **TDD / test-first** — Write tests before implementation where it fits.
- **Tests as documentation** — Tests should clearly describe intended behavior.

# Content & Copy

- **No em/en-dashes in copy.** Do not use `—` or `–` in any user-facing text (page copy, headings, metadata, alt text, UI strings). They read as AI-generated. Rewrite with a period, comma, colon, parentheses, or the word "to" for ranges. This applies to prose only; a hyphen `-` in code, IDs, or class names is fine.

# Commit Conventions

- **Conventional Commits** — Format: `<type>(<optional scope>): <description>`. Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `build`, `ci`. Use imperative mood ("add", not "added"). Keep the subject line ≤72 chars.
- **Atomic commits** — Each commit is one logical, self-contained change that builds and passes tests on its own. Split unrelated changes into separate commits; don't bundle a refactor with a feature.
- **Do NOT add Claude as a co-author or author** in commits. Omit any `Co-Authored-By: Claude` trailer and any Claude attribution.
