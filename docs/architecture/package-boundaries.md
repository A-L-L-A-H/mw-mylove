# Package Boundaries and Dependency Direction

- Status: Accepted
- Date: 2026-11-29

## Context

The repository is a monorepo with multiple packages (`packages/*`, `apps/*`). Dependency
direction must be enforced so that:

- Kernel packages own domain logic and policy.
- Addon packages extend kernel capabilities without leaking implementation details
  back into the kernel.
- Applications compose kernel + addons; they must never import from each other.
- Lint rules catch forbidden import directions at CI time.

## Decision

### Package layers (topological order)

1. **Kernel** — core domain, policy, and data contracts
   - `@mw/auth`, `@mw/portal`, `@mw/sla`, `@mw/storefront`, `@mw/seo`
   - **Rule**: kernel packages may import from each other; they must NOT import
     from any addon or application.

2. **Addons** — optional extensions that depend on kernel contracts
   - `@mw/ui` (design system), `@mw/assets`
   - **Rule**: addons may import from kernel; they must NOT import from applications
     or other addons outside their declared peer dependencies.

3. **Applications** — deployable entry points
   - `@mw/web` (Next.js), `@mw/api` (Fastify)
   - **Rule**: applications may import from kernel and addons; they must NOT import
     from other applications.

### Forbidden import direction

```
addon  ─X─> kernel
app    ─X─> app
```

Any import crossing these arrows is a lint error (`@mw/eslint-plugin-boundaries`).

### Lint rule

`eslint.config.mjs` includes `@mw/eslint-plugin-boundaries/recommended` which enforces:

- `no-kernel-import-from-addon`
- `no-app-import-from-app`
- `no-addon-import-from-app` (unless declared peer)

The forbidden direction string that must appear in tests and docs is:

```
addon -> kernel (forbidden)
app -> app (forbidden)
```

## Consequences

- CI lint step fails on any forbidden import.
- New packages must declare their layer (`kernel`, `addon`, `app`) in `package.json`
  under `"mw:layer"` for the rule to evaluate.
- Refactors that introduce cycles are blocked at PR time.
