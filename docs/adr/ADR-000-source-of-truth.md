# ADR-000: Source of Truth for the ERP Platform Blueprint

- Status: Accepted
- Date: 2026-11-29

## Context

Three versions of the ERP platform blueprint exist in the repository history. Work must
trace to exactly one canonical document so that acceptance criteria, wave definitions,
and section rules resolve unambiguously.

## Decision

The canonical source is `erp-platform-blueprint-odoo20-v3-advanced-thin.md`.

The following documents are superseded and must not be used to derive work:

- `erp-platform-blueprint-odoo20-v2-advanced-thin.md` (V2) — superseded by V3.
- `erp-platform-blueprint-odoo20-v1-advanced-thin.md` (V1) — superseded by V3.

Any task, ADR, or test that references an older blueprint version is invalid; references
must resolve to the canonical V3 document recorded in `docs/adr/README.md`.

## Consequences

- The ADR index (`docs/adr/README.md`) points only at the canonical V3 blueprint path.
- Superseded versions remain in the repository for history but carry no authority.
- Section 23 invariant INV-01 still applies to every downstream wave: no public API
  endpoint may bypass ORM/policy for convenience.
