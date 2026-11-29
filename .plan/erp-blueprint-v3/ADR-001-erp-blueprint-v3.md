# ADR-001: ERP Blueprint V3 Implementation Plan Fidelity

- **Status:** Accepted
- **Date:** 2026-11-29
- **Plan ID:** `erp-blueprint-v3`

## 1. Failure Mode

A prior bundle used invented wave names and omitted W5 Generic Web Runtime, W6 Workflow Messaging and Automation, W7 Core Business Foundation, W8 Indonesia and External Integrations, W9 Advanced Applications. That bundle would implement infrastructure and skip the business and production surface in the source document.

## 2. Decision

Compile 11 waves W0 through W10 directly from Section 22. Expand each blueprint task code into atomic tasks with one source file and one test file. Use globally unique task codes W001 through W198. Use one verify command per task. Keep file ownership disjoint across all 198 tasks.

## 3. Scope

In scope: blueprint Section 22 task codes, Section 23 rules as task invariants, Section 24 criteria as acceptance anchors, native plan-taskos JSON and Markdown shards.

Out of scope: Python Odoo addon compatibility, arbitrary database stored code execution, direct import of upstream Odoo modules.

## 4. Mainstream Pattern versus Departure

| Mainstream pattern | Departure | Basis |
|---|---|---|
| Broad feature waves with shared file ownership | 198 atomic tasks with disjoint owner files | Section 22 and Section 23 |
| Subjective acceptance language | Binary assertions and one verify command per task | Section 24 |

## 5. Verification Gates

| Gate | Command | Pass condition |
|---|---|---|
| Native lint | `plan-taskos lint erp-blueprint-v3 --repo z:/repo/mw-mylove` | Zero errors |
| Wave count | JSON wave file scan | 11 wave files and 11 spec files |
| Blueprint parity | Ref set comparison | Every Section 22 code appears in the matching wave |
| Ownership | Disjoint file check | No file appears in two tasks |
| DAG | Graph walk | No cycle and all dependencies resolve |

## 6. Rollback

Restore the prior `.plan/erp-blueprint-v3` bundle from git. No runtime code is changed by this plan.
