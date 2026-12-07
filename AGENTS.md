---
contract: "DOCUMENTATION_CONTRACT.md"
id: "AGENTS"
version: "1.0.0"
owner: "community-team"
status: "implemented"
last_verified: "2026-12-07"
---
# AGENTS.md

mw-mylove — Community & Portal.

## Exec

| Key | Value |
|---|---|
| Mode | Autonomous. Zero micro-confirmations on safe tasks. |
| Repo | `A-L-L-A-H/mw-mylove` · branch `main` |
| Stack | TypeScript/Bun |
| Profile | portal |
| Loop | `DISCOVER → PLAN → AUDIT → IMPLEMENT → VERIFY → DOCUMENT → PUSH → EVOLVE` |

## Language Standards

- **TypeScript validation**: `tsc --noEmit`
- **ESLint**: `eslint .`
- **Prettier**: `prettier --check .`
- **Dependency auditing**: `npm audit` + Renovate/Dependabot

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Health check |

## Security

- Default-deny: every route needs a verified principal
- Only explicit public allowlist (`/health`, `/ready`, onboarding, non-prod `/docs`) is anonymous
- `company_id` on every row, derived from the principal and fail-closed
- Parameterized values only, plus a column/sort identifier allowlist
- No raw string queries; no arbitrary-SQL tool on the public surface

## Commands

- `bun run dev` — start development server
- `bun run build` — build the application
- `bun test` — run all tests

## Documentation

- See `README.md` for service overview
- API docs at `/health` endpoint
- See `docs/` for deployment and operations guides

## Forbidden

- Root-level `frontend/` directory
- Root-level `backend/` directory
- Tests outside `tests/` directory
- Documentation outside `docs/` directory
