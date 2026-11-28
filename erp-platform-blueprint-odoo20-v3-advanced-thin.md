# ERP Platform Architecture Blueprint — Odoo 20 Reference / Advanced Thin Runtime

**Document ID:** ERP-ARCH-OD20-V3  
**Status:** Architecture baseline for implementation  
**Version:** 3.0.0  
**Research snapshot:** 2026-11-28  
**Reference:** Odoo 20.0 public source + Odoo 20.0 developer documentation  
**Target stack:** TypeScript runtime, PostgreSQL, Next.js web client, worker processes  
**Architecture style:** metadata-compiled ORM, declarative addon packages, composable models, registry-per-database, generic application runtime  
**Supersedes:** Brainstorm V2 and ERP Platform Blueprint V1

---

## 0. Normative language

The terms **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and **MAY** are normative requirements.

- **Platform**: deployed runtime and control plane.
- **Database**: one ERP data environment and one model registry generation.
- **Tenant**: customer isolation boundary in the hosting/control plane.
- **Company**: legal entity or branch represented inside an ERP database.
- **Addon**: versioned installable package containing models, data, security, UI metadata, code and assets.
- **Application**: addon or addon set exposed as an end-user business application.
- **Feature**: capability enabled by module installation, configuration, license, integration or feature flag.
- **Registry**: immutable compiled runtime description of installed models, fields, methods, mixins, policies, views, actions and services.
- **External ID**: stable module-scoped identifier for a metadata/data record, independent of database integer ID.
- **Descriptor**: declarative model/field definition compiled by the framework.

The design MUST distinguish Odoo reference behavior from platform-specific implementation decisions. This document describes an Odoo-inspired architecture; it does not promise Python/Odoo source or database compatibility.

## 1. Architecture objective

Build a modular ERP runtime where addon authors describe business intent once. The framework derives storage schema, runtime model metadata, standard CRUD behavior, generic UI, API metadata, audit columns, indexes, navigation defaults and migration plans wherever deterministic derivation is possible.

### 1.1 Primary design law

> **Thin at the edge; rich in the kernel.**

Addon authoring MUST be thin. The platform kernel MUST be complete. Thinness MUST NOT be achieved by removing explicit business rules, weakening security, or hiding destructive behavior behind automation.

### 1.2 Target authoring surface

A basic model MUST require only:

1. stable technical model name;
2. business fields;
3. relation targets/inverse fields where the type cannot be inferred;
4. explicit business logic only when the behavior is not derivable.

The framework MUST derive by default:

- physical table and column names;
- primary key and technical access-log columns;
- field metadata and model metadata;
- SQL types, FK constraints and relation tables;
- default indexes from declared index/search semantics;
- `display_name` resolution;
- basic form/list/search views;
- generic CRUD endpoints and actions;
- schema diff and migration plan for additive changes;
- registry composition and caches;
- audit fields, transaction scope and validation plumbing.

The framework MUST NOT infer:

- who is allowed to read/write business data;
- accounting treatment or statutory tax rules;
- approval authority;
- legally binding document numbering;
- inventory valuation policy;
- workflow transitions that alter financial or physical state;
- destructive data migration intent.

These remain explicit data or business logic.

### 1.3 Goals

- Odoo-like model/field/recordset semantics, module lifecycle and metadata-driven UI.
- Stronger compile-time validation and runtime safety than a dynamic plugin system.
- Low-boilerplate addon authoring.
- Extensible business applications without core forks.
- Safe installation, upgrade, rollback, recovery and multi-version operation.
- Database-level and application-level tenant isolation.
- Declarative defaults with escape hatches for code-heavy domains.
- Automation-friendly work breakdown for local AI coding agents.

### 1.4 Non-goals

- Direct import of Python Odoo addons without a compatibility layer.
- Reproducing all Odoo Enterprise functionality in the base kernel.
- Treating every upstream addon directory as a standalone business app.
- Arbitrary execution of user-supplied JavaScript/TypeScript, Python, SQL or template expressions from database metadata.
- Making all business logic declarative. Domain-specific services remain code when appropriate.
- Automatically deleting business data when a module is removed.

## 2. Reference baseline and corrections

### 2.1 Version baseline

Use the Odoo `20.0` branch and Odoo 20.0 developer documentation as the primary reference. Pin all source comparisons to an immutable Git commit in the implementation repository before porting behavior. Do not use `latest` URLs as reproducible implementation specifications.

Odoo 20's public source contains business addons, technical addons, localization modules, payment/integration adapters and test addons. Public Community source is not the complete Odoo product catalogue: Enterprise and hosted-service capabilities must have separate availability labels.

### 2.2 Corrections to V2

| V2 assumption | V3 contract |
|---|---|
| `ir.model.access` + `ir.rule` as primary security model | Use Odoo 20's `ir.access` reference: operation set (`c/r/u/d`), optional group and optional domain. Keep extension points, not a second legacy policy engine. |
| ACL default-allow | Default-deny. Explicit grants are required. |
| Inject `tenant_id` in every model | Tenancy mode is a deployment decision. Database-per-tenant may not need tenant columns in every business table. Shared-database mode requires tenant scope everywhere, preferably reinforced by PostgreSQL RLS. |
| Inject `company_id` in every model | Company ownership is an explicit model convention. Shared/global models may not carry it. |
| `active`, `company_id`, `sequence` universally injected | Treat as reserved conventions/mixins. `active` is present only when archive behavior is required. |
| Model declaration equals runtime class | Compile declarations, extensions, mixins and services into an immutable registry generation. |
| JSON/XML/YAML equally valid | Choose one canonical data format. Canonical records: JSON/CSV or typed record DSL. Optional XML importer. No YAML runtime dependency. |
| Hook-based lifecycle | Declarative metadata + versioned migrations first. Hooks are exceptional, typed and audited. |
| Drop tables/columns at uninstall | Produce an impact report. No destructive data deletion without an explicit uninstall policy and approval. |
| Generic model RPC is sufficient | Expose safe model operations, named actions and typed service commands. Never expose arbitrary public methods as unrestricted RPC. |
| View definitions are mandatory for every model | Generate default views/actions automatically; explicit UI metadata only for overrides and complex UX. |
| `display_name` is necessarily a stored column | It is a computed/runtime field unless a measured workload requires a materialized/searchable representation. |
| One registry per tenant | One active registry per database + module-set/schema/runtime fingerprint. Tenant context is enforced separately. |

## 3. Logical architecture

### 3.1 Four planes

```text
CONTROL PLANE
  tenant provisioning | plans/entitlements | database lifecycle | secrets | deployment policy
       |
       v
RUNTIME PLANE
  one ingress -> auth/session -> request context -> service/RPC dispatcher -> ORM -> PostgreSQL
       |                                                |
       |                                                +-> immutable registry generation
       v
APPLICATION PLANE
  generic web client | application addons | workflows | reports | import/export | portal
       |
       v
ASYNC PLANE
  worker pool | scheduler | event outbox/inbox | email/SMS | webhooks | integration adapters
```

### 3.2 Runtime package boundaries

```text
platform/
├── apps/
│   ├── server/                  # sole public ingress; authn, routing, RPC and REST adapters
│   ├── web/                     # Next.js app shell, navigation and generic metadata renderer
│   ├── worker/                  # queue consumers, cron, mail, webhook and integration jobs
│   ├── cli/                     # db init, addon list/install/upgrade/remove, health, backup
│   └── installer/               # platform provisioning and ERP first-run orchestration
├── packages/
│   ├── kernel/                  # env, context, errors, transaction, lifecycle, event primitives
│   ├── descriptor/              # model/field/mixin/action/view declarative DSL and validators
│   ├── registry/                # model composition, method resolution, registry generations
│   ├── orm/                     # recordsets, CRUD, relations, domains, compute, cache, prefetch
│   ├── schema/                  # DDL compiler, schema introspection, diff and migration executor
│   ├── metadata/                # ir.* and res.* models, external ID system
│   ├── modules/                 # discovery, manifest, solver, install/upgrade/uninstall state machine
│   ├── data-loader/             # CSV/JSON/XML importer, ordered references, noupdate semantics
│   ├── access/                  # model/record/field/action/tenant/company policy enforcement
│   ├── views/                   # view parser, inheritance resolver and view metadata compiler
│   ├── actions/                 # window, server, client, URL, report, wizard and scheduled actions
│   ├── workflow/                # state transitions, approvals, automation and activity engine
│   ├── web-runtime/             # widgets, generic list/form/kanban/search and action dispatcher
│   ├── reports/                 # HTML/PDF rendering, templates, paper formats and attachment reuse
│   ├── messaging/               # chatter, followers, activities, mail, notifications and realtime bus
│   ├── files/                   # attachment metadata, object storage, preview and access policy
│   ├── localization/            # locale, currency, tax localization, language and translation APIs
│   ├── integrations/            # provider contracts, payments, shipping, EDI, OAuth and connectors
│   ├── observability/           # audit, structured logs, metrics, tracing and module-operation history
│   ├── sdk/                     # addon generator, type helpers, linter and validation CLI
│   └── testkit/                 # isolated db fixtures, module fixtures, factories and test harness
└── addons/
    ├── base/                    # mandatory system metadata and identity foundation
    ├── web/                     # mandatory generic backend client module
    ├── base_setup/              # first-run/setup configuration UI and services
    ├── mail/                   # messaging/chatter/activity capability
    ├── contacts/               # contact app and partner UX
    ├── crm/ sales/ account/ purchase/ stock/ mrp/ project/ hr/ point_of_sale/ ...
    └── l10n_*/                  # jurisdiction-specific fiscal and regulatory extensions
```

### 3.3 Core boundary rules

- `kernel` MUST NOT import business addons.
- `orm` MUST NOT import HTTP, Next.js, React or provider SDKs.
- `metadata` stores definitions; `registry` compiles executable descriptors. Database records MUST NOT dynamically import code.
- `modules` orchestrates lifecycle; `schema` owns DDL; addon code MUST NOT issue ad hoc DDL during normal install.
- `access` is the sole source of backend authorization decisions. UI visibility is not authorization.
- `web-runtime` reads metadata through authorized APIs; it never reads PostgreSQL directly.
- `worker` uses the same ORM, policy and service contracts as HTTP requests.
- Provider integrations MUST execute outside the main business transaction through an outbox/job when external side effects are involved.

### 3.4 Registry identity

Registry cache identity MUST include:

```text
(database_id,
 runtime_build_id,
 schema_revision,
 installed_addon_set_hash,
 addon_code_digest,
 metadata_generation)
```

A request/job pins one registry generation for its entire unit of work. Registry replacement is atomic and only happens after module operation commit and post-upgrade verification.

## 4. Ultra-thin addon authoring contract

### 4.1 Minimal model

```ts
import { model, Char, Text, Many2one, One2many } from "@platform/addon";

export default model("academy.course", {
  name: Char.required(),
  description: Text(),
  instructor_id: Many2one("res.partner"),
  session_ids: One2many("academy.session", "course_id"),
});
```

For a field with no override, the descriptor accepts the bare type shorthand (`name: Char`). The function form is only used when a relation target, inverse field, validation or non-default behavior is required. Labels, help text, SQL type, default widgets, display-name selection, access-log fields, table/index derivation and standard views are compiler defaults. Do not force authors to repeat inferred metadata.

This declaration MUST be sufficient for the compiler to create the model metadata, SQL table, fields, indexes required by options, default search/display behavior and generic CRUD UI. No addon code declares `id`, access-log fields, table names, repositories, CRUD routes, generic controllers, cache code or migration SQL for this basic case.

### 4.2 Minimal addon structure

```text
academy/
├── __manifest__.json
├── models/
│   ├── course.ts
│   └── session.ts
├── security/
│   └── ir.access.csv
├── data/
│   └── sequence.json
├── views/                       # optional; only when default views are insufficient
├── services/                    # optional; non-trivial business commands
├── migrations/                  # required only for non-derivable data transforms
├── static/                      # optional assets
└── tests/                        # required for published addons
```

### 4.3 Minimal manifest

```json
{
  "name": "Academy",
  "version": "1.0.0",
  "depends": ["base", "contacts"],
  "application": true,
  "data": ["security/ir.access.csv", "data/sequence.json"],
  "license": "LGPL-3"
}
```

The manifest MUST remain declarative. It MUST NOT execute code during discovery. Optional metadata includes `summary`, `category`, `author`, `website`, `installable`, `auto_install`, `excludes`, `countries`, `assets`, `demo`, `external_dependencies`, `edition`, `core_compatibility`, `post_init_hook` and uninstall policy. The SDK supplies defaults for omitted descriptive metadata where safe.

### 4.4 Thinness rules

Addon authors MUST NOT implement the following for ordinary CRUD models:

- a hand-written SQL table definition;
- duplicated `id`, `create_date`, `create_uid`, `write_date`, `write_uid` fields;
- repository/DAO classes;
- generic CRUD endpoints;
- list/form renderer components;
- per-model cache and prefetch logic;
- menu/action boilerplate when compiler defaults are sufficient;
- hand-authored migrations for purely additive fields;
- duplicate labels when generated labels are acceptable.

Addon authors MUST explicitly declare:

- business fields and relations;
- security grants and restrictions;
- business invariants and state transitions;
- financial/inventory side effects;
- custom views/actions only when defaults are inadequate;
- non-additive data transformations;
- integration credentials/configuration requirements;
- model ownership and uninstall data-retention policy.

### 4.5 Automatic UI generation

When no explicit view exists, the compiler generates:

- list view using primary/searchable fields;
- form view with required fields, relations and logical groups;
- search view for searchable fields and common filters;
- kanban view where a usable title/status/cover field exists;
- default window action;
- default menu node only when the model is explicitly designated as a navigable root or the addon declares one primary navigation model.

Generated metadata is persisted and marked `origin=generated`, `generator_version`, `source_model_hash`. Explicit user/addon overrides take precedence. A compiler update MUST reconcile generated artifacts without overwriting manually customized views.

### 4.6 Business logic escape hatch

Non-trivial behavior belongs in typed service commands or model methods, not arbitrary metadata expressions.

```ts
export class CourseService {
  @command({ name: "academy.course.publish", idempotent: true })
  async publish(ctx: CommandContext, courseIds: RecordId[]): Promise<void> {
    // Validate state, authorization, required fields and publish transition.
    // Write through ORM and append domain events in the current transaction.
  }
}
```

A command MUST declare its authorization policy, transaction mode, idempotency, input schema and audit classification. Command registration is compiled from trusted addon code; it is not editable into arbitrary executable code in database records.

## 5. Model descriptor and registry compiler

### 5.1 Descriptor forms

Supported declaration kinds:

| Kind | Storage | Purpose |
|---|---|---|
| Persistent model | Table | Business records |
| Abstract model | No table | Reusable behavior/fields |
| Transient model | Temporary table with retention/GC | Wizards and short-lived state |
| Model extension | Existing table | Add fields/methods/mixins to a model |
| Classical inheritance | New table | New model derived from another model's fields/behavior |
| Delegation composition | Own table + relation to parent | Composition/inherited field exposure |
| SQL/materialized model | Read-only or controlled refresh | Analytical/reporting projections |

### 5.2 Compile phases

1. Discover addon package and validate manifest schema.
2. Resolve addon dependency closure and exclusions.
3. Load descriptor modules in deterministic dependency order.
4. Normalize names, types, defaults, inheritance and mixins.
5. Resolve relation targets and inverse fields.
6. Validate duplicate model/field definitions and extension compatibility.
7. Compose inheritance and method resolution order.
8. Build compute dependency graph and detect cycles.
9. Derive metadata records and target schema.
10. Generate a schema diff and migration plan.
11. Load metadata/data/security/views/actions in dependency order.
12. Build immutable registry snapshot and runtime dispatch tables.
13. Run registry validation and smoke tests.
14. Publish the registry generation atomically.

### 5.3 Composition precedence

- Base model descriptor defines original fields and default methods.
- Installed model extensions apply in deterministic dependency order.
- Explicit extension priority MUST be declared only when dependency order cannot resolve conflicts.
- Incompatible field redefinitions MUST fail compilation unless the change is a documented widening/compatible override.
- Method overrides MUST declare extension intent and use explicit `super` chain behavior.
- Mixins MUST be composed once; duplicate mixin inclusion is idempotent.
- Field conflicts MUST never be resolved by filesystem ordering.

### 5.4 Naming contract

- Technical model names use lowercase dot notation: `sale.order`, `res.partner`.
- Field names use lowercase snake_case.
- SQL identifiers are derived from stable technical names and validated against PostgreSQL identifier limits.
- Physical table name defaults to dot-to-underscore translation, with collision detection.
- Public API identifiers MUST be stable UUID/ULID or opaque IDs; internal database IDs MUST NOT be treated as public security tokens.
- External IDs use `addon_name.record_key` and MUST be immutable once published except through an explicit rename migration.

## 6. ORM contract

### 6.1 Automatic fields

The ORM supplies the following behavior as framework-managed fields/metadata:

| Field | Behavior | Rule |
|---|---|---|
| `id` | Internal primary key | BIGINT identity by default; never declared in addon |
| `display_name` | Human-readable record label | Runtime computed by `_rec_name`/display-name resolver; not necessarily a physical column |
| `create_date` | Creation timestamp | Automatic when access logging enabled |
| `create_uid` | Creator user | Automatic when access logging enabled |
| `write_date` | Last-write timestamp | Automatic when access logging enabled |
| `write_uid` | Last writer | Automatic when access logging enabled |
| `__version` | Optimistic version token | Platform-specific concurrency support; not exposed as ordinary business field |
| `tenant_id` | Tenant key | Only mandatory in shared-database tenancy mode or explicit tenant-scoped table |

Access log behavior defaults ON for persistent business models. It may be disabled for technical tables where measured and justified. Transient models MUST have expiry/retention policy and must not store long-lived secrets in plaintext.

### 6.2 Reserved conventions (not universally injected)

- `name`: default display field when appropriate.
- `active`: archive/unarchive semantics and active-only default search.
- `company_id`: company ownership/shared record scope.
- `parent_id` + `parent_path`: hierarchical tree behavior.
- `sequence`: ordering convention.
- `state`: workflow convention, not an automatically enforced workflow.
- `message_*`, `activity_*`: added by messaging/activity mixins.
- `currency_id`: required by monetary field configuration when not derivable from the environment.

The compiler MUST reject accidental collision with framework-reserved names. Addons MUST NOT override primary key, access-log semantics or tenant enforcement.

### 6.3 Field catalogue

**Scalar fields**

- `Char`, `Text`, `Html`;
- `Boolean`;
- `Integer`, `Float`, `Monetary`;
- `Date`, `Datetime`, `Duration`;
- `Selection`;
- `Json`;
- `Binary`, `Image`.

**Relational fields**

- `Many2one(target, { onDelete, required, index, domain, checkCompany })`;
- `One2many(target, inverseField)`;
- `Many2many(target, { relation, column1, column2, onDelete })`;
- `Reference` (model discriminator + record ID; no physical FK);
- `Many2oneReference` (ID + model discriminator; no physical FK).

**Derived fields**

- `Computed({ depends, store, compute, inverse, search, precompute, computeSudo })`;
- `Related(path, { store, depends, readonly })`;
- company-dependent/property values keyed by company with explicit fallback semantics;
- translated values with locale fallback chain.

**Field metadata**

`label`, `help`, `required`, `readonly`, `default`, `index`, `copy`, `groups`, `translate`, `size`, `digits`, `currencyField`, `domain`, `context`, `onDelete`, `checkCompany`, `store`, `compute`, `depends`, `inverse`, `search`, `precompute`, `computeSudo`, `aggregator`, `groupExpand`, `companyDependent`, `attachment`, `sanitize`, `sanitizeTags`, `sanitizeAttributes`, `sanitizeStyle`, `selectionAdd`.

All field options MUST be validated against the declared field type. Unsupported options MUST fail compile-time validation. HTML must be sanitized server-side. Binary/image payloads SHOULD use object storage through attachment indirection once size or retention policy requires it.

### 6.4 SQL mapping

| Field | PostgreSQL representation |
|---|---|
| Char | `varchar` or `text` with declared size constraint |
| Text/Html | `text` |
| Boolean | `boolean` |
| Integer | `integer` or `bigint` based on range policy |
| Float | `double precision` or `numeric` when exact arithmetic is required |
| Monetary | `numeric(precision, scale)` with currency semantics |
| Date | `date` |
| Datetime | `timestamptz`, stored in UTC |
| Selection | `varchar` plus check/metadata validation |
| Json | `jsonb` |
| Binary/Image | attachment/object-storage pointer or controlled bytea for small payloads |
| Many2one | FK column + index policy |
| One2many | inverse FK on target model |
| Many2many | dedicated relation table + unique pair |
| Reference | model key + record ID; application integrity validation |

Never use floating point for financial amounts. Currency rounding MUST use currency precision and explicit rounding methods.

### 6.5 Recordset API

```ts
const Course = env.model("academy.course");
const rows = await Course.search(domain, { order: "name asc", limit: 80 });
const row = await Course.browse(courseId).exists();
const data = await rows.read(["name", "instructor_id"]);
await row.write({ name: "Advanced Course" });
await row.unlink();
```

Required methods:

- `browse`, `search`, `searchCount`, `searchRead`, `searchFetch`, `read`, `fetch`;
- `create` (single and batch), `write`, `unlink`, `copy`, `exists`;
- `nameSearch`, `defaultGet`, `fieldsGet`, `getMetadata`;
- `filtered`, `filteredDomain`, `mapped`, `sorted`, `grouped`;
- `readGroup`/aggregation, `exportData`, `loadData`;
- `withContext`, `withUser`, `withCompany`, `withEnv`;
- `sudo` equivalent only as privileged capability (see security policy);
- cache flush, cache invalidation and computed-field invalidation APIs.

Recordsets MUST preserve model identity, environment/context and deterministic ordering. Empty recordsets are valid. A singleton-only scalar access MUST fail loudly when the recordset contains multiple rows. Relational fields return recordsets, never raw arbitrary IDs as the primary public API.

### 6.6 Relational command protocol

Support typed commands equivalent to:

- `CREATE(values)`;
- `UPDATE(id, values)`;
- `DELETE(id)` — delete target row;
- `UNLINK(id)` — remove relation only, subject to relation semantics;
- `LINK(id)`;
- `CLEAR`;
- `SET(ids)`.

Command validation MUST check target model, FK ownership, company consistency, tenant scope, access rights and on-delete semantics before mutation.

### 6.7 Domain language

Represent domains as a typed AST. Support logical `AND`, `OR`, `NOT` and validated operators:

`=`, `!=`, `>`, `>=`, `<`, `<=`, `in`, `not in`, `like`, `ilike`, `not like`, `not ilike`, `=like`, `=ilike`, `child_of`, `parent_of`, `any`, `not any`, `is set`, `is not set`, plus access-policy predicates.

Requirements:

- Parse and validate field paths against the registry.
- Validate operator compatibility with field type.
- Compile identifiers only from registry-validated names.
- Bind all values as SQL parameters.
- Never concatenate caller-provided SQL, model names, sort columns or operators.
- Preserve null semantics and relation traversal semantics.
- Add query plan safeguards, max domain depth, max IN size and pagination limits.
- Support count/group queries without hydrating full records.
- Add index recommendations from real query telemetry; do not auto-index every field.

### 6.8 Compute engine

- Compute dependency graph is compiled at registry build time.
- Stored computed fields are invalidated from exact changed dependencies.
- Recompute work is batched and transaction-aware.
- Detect recursion/cycles and reject invalid dependency graphs unless explicit recursive strategy exists.
- `precompute` is opt-in; it MUST be benchmarked for batch and singleton creation.
- `computeSudo` is privileged and requires a security review.
- `inverse` and `search` handlers must be type-checked and covered by tests.
- Non-stored computed fields cannot participate in SQL grouping unless a custom aggregation strategy exists.

### 6.9 Defaults, constraints and onchange

- Defaults: literal, context-derived, user/company-derived or typed function. Function defaults must be deterministic within the creation context.
- Required fields: validate in ORM and database where possible. Add not-null DDL only after data backfill.
- SQL constraints: unique/check/exclusion constraints with explicit names and error mapping.
- Python/TypeScript constraints: batch-safe, side-effect-free validation after values are normalized.
- Onchange: UI assistance only. It MUST NOT contain business-critical invariants, accounting logic, stock movements or authorization decisions.
- Server-side business validation MUST execute on create/write/command regardless of UI source.

### 6.10 Cache and prefetch

Implement an environment-scoped field cache and record prefetch mechanism. Cache key MUST include database, registry generation, model, record, field, company context, language/context dependencies and security scope where applicable. Prefetch scalar fields across recordsets and subscribe related recordsets for second-level prefetch. Provide explicit `fetch`/`searchFetch` operations when automatic heuristics are insufficient.

No cross-user or cross-tenant cache reuse is permitted unless the cached item is proven context-independent and policy-safe. Access-policy changes invalidate the affected authorization caches immediately.

### 6.11 Transaction and concurrency

- One HTTP business command = one database transaction unless explicitly declared otherwise.
- All ORM writes and domain-event outbox writes commit atomically.
- External network calls MUST NOT execute inside a transaction that may be retried.
- Use savepoints for isolated sub-operations only when rollback semantics are explicit.
- Use row locks for financial/stock state transitions requiring serialization.
- Use optimistic version checks for interactive writes where lost updates are possible.
- Retry serialization/deadlock failures with bounded retry and idempotency key.
- `unlink` must run referential checks and model lifecycle hooks; FK behavior is not a replacement for business rules.

## 7. Inheritance, mixins and extension points

### 7.1 Inheritance

- Extension inheritance augments an existing model in-place; no new table.
- Classical inheritance creates a new model/table with inherited fields/methods.
- Delegation inheritance composes a parent record through a relation and exposes delegated fields.
- Abstract models provide non-storage reusable behavior.
- Transient models back wizards and must have retention cleanup.

These modes MUST be represented as distinct descriptor types; do not infer inheritance mode solely from whether `_name` is present.

### 7.2 Mixin catalogue

Framework-neutral core mixins may include:

- `mail.thread`: chatter/messages/follower tracking;
- `mail.activity.mixin`: scheduled activities;
- `portal.mixin`: portal access and token policy;
- `sequence.mixin`: document sequence behavior;
- `company.mixin`: company ownership/checking;
- `image.mixin`, `avatar.mixin`: image helpers;
- `utm.mixin`: campaign attribution;
- `rating.mixin`: rating aggregation;
- `website.published.mixin`: publication state;
- `analytic.mixin`: analytic distribution;
- `resource.mixin`: calendar/resource binding.

Mixins MUST be installed by the addon that owns their behavior. Base ORM must not silently attach all mixin fields to every model.

### 7.3 Extension safety

Addon extensions MUST declare the model they extend and minimum compatible addon version. Removing an extension MUST produce a schema/data impact plan. Multiple addons may extend one model; composition order must be deterministic and conflict-checked.

## 8. Metadata and Base system catalogue

### 8.1 `base` definition

`base` is mandatory system metadata + master identity data. It is not the complete ERP application suite and not the HTTP/React client. Keep three layers distinct:

1. **Kernel packages**: runtime code and infrastructure.
2. **`base` addon**: mandatory system records/models and bootstrap data.
3. **Other technical/business addons**: `web`, `mail`, `contacts`, `account`, etc.

### 8.2 Mandatory metadata model families

| Family | Models / records | Required capability |
|---|---|---|
| Model registry | `ir.model`, `ir.model.fields`, `ir.model.fields.selection` | Model/field definition and reflection |
| External IDs | `ir.model.data` | Stable XML/external ID lookup, ownership and update semantics |
| Addon registry | `ir.module.module`, dependency, category, exclusion | Discoverable module state, dependencies and compatibility |
| Security | `res.groups`, group privilege/category, `ir.access` | Identity role model and record-aware permissions |
| UI metadata | `ir.ui.view`, `ir.ui.menu` | Persisted view trees, inheritance, navigation |
| Actions | `ir.actions.actions`, `act_window`, `act_url`, `client`, `server`, `report`, `act_window.view` | Action dispatch and bindings |
| Sequences | `ir.sequence` | Gap policy, date ranges, prefix, padding and concurrency |
| Scheduler | `ir.cron`, trigger records | Periodic job metadata and execution control |
| Attachments | `ir.attachment` | File metadata, access, checksum, storage backend |
| Configuration | `ir.config_parameter`, `ir.default` | System config and user/company/model defaults |
| Search/export | `ir.filters`, `ir.exports`, export lines | Saved filters and export profiles |
| Observability | `ir.logging`, profiler/query records | Administrative logs and performance diagnostics |
| Assets | `ir.asset` | Backend/frontend asset bundle inheritance and cache versioning |
| Reports | `report.paperformat`, report templates/actions | HTML/PDF output metadata |
| Localization | `res.lang`, `res.country`, `res.country.state`, `res.country.group` | Locale and geography reference data |
| Currency | `res.currency`, `res.currency.rate` | Precision, symbols, rate history |
| Bank data | `res.bank`, `res.partner.bank` | Financial institution and partner bank master data |
| Organization | `res.company`, branches, company contacts | Company hierarchy and properties |
| Contacts | `res.partner` | Person/company/address/contact master record |
| Identity | `res.users`, preferences, API keys, devices, identity checks | User account, login binding and device lifecycle |
| UI/runtime config | user settings, menus, web actions, report layout | Client-specific runtime settings |

### 8.3 Additional `base` wizard and administrative flows

The base system MUST provide:

- database initialization;
- module list refresh/discovery;
- install/upgrade/uninstall confirmation and operation report;
- import/export language;
- install/import language;
- partner merge with duplicate resolution;
- model/menu scaffolding wizard;
- default value management;
- report paper format and document layout configuration;
- user/group/API key/device administration;
- attachment inspection and storage verification;
- logging/profiling inspection for authorized administrators.

### 8.4 Technical addon baseline

| Addon | Responsibility |
|---|---|
| `base` | Mandatory model metadata, users, groups, companies, module manager, views/actions/menus, files, sequence, cron, config, logging |
| `base_setup` | Setup/settings app, company configuration and first-run screens |
| `web` | Backend web client, generic view/action runtime, asset bundles, client services |
| `web_tour` | Guided UI tours and automated onboarding walkthrough hooks |
| `web_hierarchy` | Hierarchy/tree view support |
| `mail` | Discuss, mail gateway, chatter, messages, followers, activities, templates, notifications |
| `bus` | Real-time event transport and presence channels |
| `resource` | Work calendars and resource availability primitives |
| `calendar` | Calendar appointments and scheduling UI |
| `base_automation` | Event/time-triggered automation rules and server action binding |
| `onboarding` | Onboarding progress and setup task infrastructure |
| `base_import` | CSV/XLSX-style import flow, field mapping and validation |
| `attachment_indexation` | Search/index metadata for supported attachment contents |
| `portal` | Portal identity, access and portal menus |
| `rating` | Ratings and rating aggregation |
| `digest` | Periodic business summary delivery |
| `contacts` | Contact app UX on `res.partner` |
| `base_geolocalize` | Address geolocation adapter and geodata workflow |
| `base_address_extended` | Extended address fields and formatting |
| `base_vat` | VAT number validation hooks/reference behavior |
| `base_iban` | IBAN validation and bank account helpers |

Each of these is an installable module except mandatory `base`/runtime components. A module may auto-install only under explicit, documented dependency conditions.

### 8.5 Metadata ownership

Every addon-owned metadata row MUST have an external ID and owner addon. Ownership metadata includes `created_by_addon`, `external_id`, `origin` (addon/generated/custom), `version_introduced`, `last_module_update`, and optional override lineage. Generated rows can be regenerated; user/custom records MUST be preserved on addon upgrade unless the migration explicitly changes them.

## 9. Security architecture

### 9.1 Security layers

1. Authentication: login/session/API key/OAuth/SSO/passkey as installed capabilities.
2. Principal resolution: user, groups, privileges, active companies, tenant.
3. Model access: allowed CRUD operation on a model.
4. Record access: domain-level restriction for specific records.
5. Field access: group/field policy, sensitive field classification.
6. Method/action access: explicit exposure and action grant.
7. Tenant isolation: mandatory scoping and database RLS where shared DB.
8. Company consistency: allowed company set and relation consistency.
9. Object/file access: attachment-level authorization and signed short-lived URLs.
10. Audit: record sensitive reads/writes, administrative bypass and policy changes.

### 9.2 Odoo 20 `ir.access` semantics to reproduce

`ir.access` uses:

- `model_id`;
- optional `group_id`;
- `operation` composed from `c`, `r`, `u`, `d`;
- optional domain;
- `active` state.

Behavior contract:

- No matching group permission = deny.
- Group permission records combine as logical OR: a record is allowed if it satisfies at least one permission domain granted by a group the user belongs to (including implied groups).
- Global restriction records (no group) combine as logical AND: every applicable restriction domain must pass.
- Group permissions and global restrictions are evaluated separately; both conditions must pass.
- `ir.access` is not allowed to recursively depend on arbitrary access checks on itself.
- Access domains can reference the current `user`, active `company_ids`, and `company_id` context through an allowlisted expression environment.
- Domains MUST be parsed/validated against the model registry on create/update and revalidated during module upgrade.

The exact combination behavior MUST be covered by executable test cases, not inferred only from this prose.

### 9.3 Access data example

```csv
id,name,model_id/id,group_id/id,operation,domain
access_course_user,Course user,model_academy_course,academy.group_academy_user,r,"[]"
access_course_owner_write,Course owner write,model_academy_course,academy.group_academy_user,cud,"[(\"user_id\", \"=\", user.id)]"
access_course_manager,Course manager,model_academy_course,academy.group_academy_manager,crud,"[]"
access_course_company,Course company boundary,model_academy_course,,crud,"[(\"company_id\", \"in\", company_ids)]"
```

This example is illustrative: the domain fields, group implications and operation semantics must validate against the actual model. The global company domain is a restriction and intersects with group permissions.

### 9.4 Additional policy rules

- UI invisibility/read-only state is not a security boundary.
- RPC command exposure requires a registered command + policy.
- Public endpoint payloads are untrusted. Validate IDs, recordsets, context and parameters at the server boundary.
- Avoid unrestricted `sudo`. Implement a scoped `withPrivilege(capability, reason)` mechanism with audit and explicit data scope.
- Raw SQL bypasses ORM security; raw SQL is restricted to infrastructure packages/migrations and must include tenant/company predicates where required.
- Field restrictions must remove inaccessible fields from metadata responses and reject direct read/write attempts.
- Sensitive fields require encryption at rest when appropriate, log redaction and explicit export restrictions.
- Security metadata updates invalidate policy caches and active API sessions as required.
- Default user/group setup is least privilege. No new business model receives `crud` permission implicitly.

### 9.5 Tenant isolation modes

**Database-per-tenant (preferred SaaS default):** each customer has a distinct database and registry. The control plane maps tenant to database. Tenant key does not need to be copied into every business table.

**Shared database (special deployment):** all tenant-owned tables include non-null `tenant_id`; reference/global tables are allowlisted. Queries, FK validation, unique indexes, sequence scope, caches, attachments, jobs, exports, reports and events are tenant-aware. PostgreSQL RLS is a second enforcement boundary. Tenant-scoped foreign keys SHOULD encode tenant ID to prevent cross-tenant references.

A database MUST NOT run in ambiguous mixed tenancy mode.

### 9.6 Multi-company isolation

- `company_id` belongs to ERP business semantics, not hosting tenancy.
- User active companies are a validated subset of allowed companies.
- Company-dependent fields use explicit current-company resolution and fallback.
- Relations with `checkCompany=true` validate compatible company scopes.
- Shared records use `company_id IS NULL` only when that model's policy allows it.
- Accounting, stock, journal, warehouse and sequence operations MUST derive company from the source document and reject mismatches.

## 10. Addon manifest, package and data format

### 10.1 Manifest schema

```json
{
  "name": "Sales CRM Bridge",
  "technical_name": "sale_crm_bridge",
  "version": "1.2.0",
  "core_compatibility": ">=20.0 <21.0",
  "depends": ["base", "sale", "crm"],
  "auto_install": ["sale", "crm"],
  "application": false,
  "installable": true,
  "category": "Sales/Integration",
  "license": "LGPL-3",
  "data": ["security/ir.access.csv", "data/defaults.json", "views/sale_order.xml"],
  "demo": [],
  "external_dependencies": {"npm": [], "bin": []},
  "assets": {},
  "excludes": [],
  "post_init_hook": null,
  "uninstall_policy": "preserve_business_data"
}
```

### 10.2 Manifest rules

- `technical_name` MUST equal package directory and remain stable after publication.
- `version` uses semantic versioning; schema/data compatibility changes must be called out.
- `depends` lists all hard dependencies. Optional integrations use capability interfaces and optional addon links, not undeclared imports.
- Dependency graph MUST be acyclic; report full cycle path.
- `auto_install=true` means install when all dependencies are satisfied. An array means install when the listed dependency subset is satisfied and the addon dependency closure is satisfiable.
- `excludes` rejects incompatible addon combinations.
- `application` determines app catalog/navigation exposure, not runtime permissions.
- `installable=false` blocks new install; already installed DB may be marked requiring manual migration.
- `data` order is deterministic and explicit. Referenced records must be loaded before consumers.
- `demo` data is opt-in and MUST not execute in production by default.
- `external_dependencies` are checked before DDL; no automatic OS package install by the ERP runtime.
- `license`, edition scope and third-party license obligations are visible before install.
- Manifest discovery MUST be side-effect-free; manifest may be parsed as JSON or compiled constant data, not executed arbitrary code.

### 10.3 Canonical data format

Use CSV for bulk tabular seed/access data and JSON or typed record DSL for structured metadata. Provide a constrained XML compatibility importer only if required. Do not support multiple semantically different loaders for the same record type.

Supported record operations:

- create/upsert via external ID;
- update only declared fields;
- delete/deactivate by external ID;
- link/unlink relations;
- noupdate/immutable seed records;
- translation records;
- `force_create` behavior only when explicitly allowed.

`noupdate=true` records are created on first install and not overwritten on module upgrade unless the migration explicitly opts in. All loader operations MUST be deterministic and safe to re-run.

### 10.4 External IDs

- Unique key: `(module, name)`.
- Maps to `(model, res_id)` with FK-like integrity validation.
- A record must have one primary owner module; cross-module references do not transfer ownership.
- Renames require an alias/migration mapping; never silently create a second record.
- Uninstall uses external ID ownership to locate module-owned metadata/data, then applies per-model uninstall policy.
- Export/import MUST preserve external IDs where allowed.

## 11. View, action and generic web runtime

### 11.1 Supported view types

Baseline generic renderer:

- Form;
- List;
- Search;
- Kanban;
- Card templates;
- Calendar;
- Activity;
- Graph;
- Pivot;
- Hierarchy/tree;
- QWeb/HTML template;
- Dashboard composition.

Advanced or licensed capabilities may include Gantt, Cohort, Grid, Map and other specialized renderers. These MUST be capability-gated rather than assumed as core.

### 11.2 Form behavior

Form architecture supports:

- sheet/header/chatter;
- groups, rows, tabs/notebook and separators;
- field widgets and formatters;
- buttons bound to named actions/commands;
- status bar/state selection;
- button boxes and smart buttons;
- conditional invisible/readonly/required expressions;
- relational one2many/many2many subviews;
- attachments and chatter integration;
- mobile layout and dialogs.

Conditions are a constrained expression AST, not raw JavaScript evaluation. Every condition is rechecked by server policy for security-sensitive behavior.

### 11.3 List behavior

- column selection and ordering;
- sorting, grouping, aggregation;
- inline editing with transactional save;
- row actions and bulk actions;
- selection and batch commands;
- optional totals and decorations;
- pagination and virtualized rendering;
- import/export actions subject to permissions.

### 11.4 Search behavior

- field search;
- named filters and favorites;
- filter composition with AND/OR;
- group-by and date intervals;
- search panel/category filters;
- default search context from actions;
- persisted `ir.filters` by user/group/company scope.

### 11.5 View inheritance

- Store view architecture as metadata records.
- Support primary/extension modes, parent view, priority and XPath/locator operations.
- Resolution order MUST be deterministic (parent first; extension descendants depth-first with stable priority ordering).
- Missing/ambiguous XPath targets MUST fail module install/upgrade unless the extension explicitly marks a tolerated optional locator.
- Validate every referenced field, widget, button action, group and nested view against registry/policy.
- Custom user views and Studio-like customizations MUST be versioned separately from upstream addon definitions.

### 11.6 Actions

Required action families:

- Window action (`model`, `view_mode`, `domain`, `context`, `target`, `limit`, search view);
- URL action;
- Client action (registered client tag + typed params);
- Server action (safe declarative command/action graph; trusted code only through addon registration);
- Report action (HTML/PDF, binding, paper format, attachment reuse);
- Wizard action (transient model + dialog target);
- Scheduled action (cron/job spec);
- Dashboard/embed action.

Action visibility is not permission. Backend action execution must check action policy, model policy and command policy.

### 11.7 Widgets and web frontend

- Field widgets resolve through a versioned registry.
- View renderer receives only authorized metadata and data.
- Addon assets are isolated by named bundle and build hash.
- Frontend component registration MUST declare supported props, event contracts and compatible runtime version.
- Client component cannot bypass server policy.
- Client-side optimistic updates must reconcile with server response/version token.
- Asset compiler handles dependency order, remove/replace/include and cache busting.

## 12. Workflow, automation, activity and messaging

### 12.1 Workflow/state machine

A workflow is not just a `state` selection. Define:

- state definitions;
- allowed transitions;
- transition guards;
- preconditions;
- side effects;
- authorization roles;
- approval requirements;
- post-transition events;
- cancellation/reversal path;
- audit metadata.

All state changes pass through a command/transition service. Direct `write({state: ...})` MUST be denied when the model declares guarded transitions.

### 12.2 Automation engine

Triggers:

- create/write/unlink events;
- field-value transition;
- time-based schedule;
- date/deadline offsets;
- incoming email/webhook;
- external integration event.

Actions:

- update allowed fields;
- create related record;
- execute named command;
- schedule activity;
- send template email/SMS;
- create approval request;
- enqueue integration job;
- invoke webhook.

Rules need domains, before/after conditions, trigger fields, sequence, active flag, retry, deduplication and recursion guard. No arbitrary code entry for ordinary users.

### 12.3 Approval engine

- approval policy by model/action/domain/amount/company;
- sequential or parallel approvers;
- role/user/group resolver;
- delegation/substitution with dates;
- threshold and conditional routing;
- approve/reject/request changes/cancel;
- immutable approval trail;
- revalidation when document values change after approval;
- escalation and overdue activity.

### 12.4 Chatter and activities

`mail` capability should cover:

- threaded messages on business records;
- followers and follower subtypes;
- internal notes vs customer email;
- message tracking for selected fields;
- incoming/outgoing email gateway;
- email templates and rendering;
- attachments;
- activities, activity plans and activity types;
- notification preferences and delivery state;
- Discuss direct/group channels, presence and real-time bus;
- message reactions, scheduled messages and moderation controls.

Mail delivery is asynchronous. Message creation and outbound delivery job creation commit atomically via outbox.

## 13. Module lifecycle and package manager

### 13.1 Module states

Use explicit states:

`unavailable`, `uninstallable`, `uninstalled`, `dependency_pending`, `preflight`, `to_install`, `installing`, `installed`, `to_upgrade`, `upgrading`, `to_remove`, `uninstalling`, `failed`, `rollback_required`.

State transitions are recorded in a module-operation ledger. State is not inferred from directory presence alone.

### 13.2 Discovery and verification

1. Scan trusted addon paths/registries.
2. Parse manifest without executing code.
3. Verify package identity, version and checksum/signature policy.
4. Validate manifest schema and compatibility range.
5. Validate dependency/exclusion constraints.
6. Verify code runtime build compatibility.
7. Verify external dependencies and provider credentials needed for required features.
8. Validate license/edition/entitlement.
9. Build installation plan and impact report.
10. Require admin approval for privileged/destructive operations.

Never install remote code directly into a live runtime without package verification and a controlled deployment step.

### 13.3 Dependency solver

- Build directed graph `addon -> dependency`.
- Detect and report cycles with full path.
- Compute transitive closure.
- Validate version ranges, optional capabilities and mutually exclusive addons.
- Resolve `auto_install` only after explicit dependency install plan is known.
- Respect country/edition/runtime constraints.
- Provide a dry-run output showing packages added, upgraded, blocked and excluded.
- Freeze the resolved package set and checksums for reproducibility.

### 13.4 Install pipeline

```text
DISCOVER
  -> VERIFY PACKAGE
  -> SOLVE DEPENDENCIES
  -> PREFLIGHT / IMPACT REPORT
  -> LOCK DATABASE REGISTRY
  -> SNAPSHOT / BACKUP POLICY
  -> COMPILE DESCRIPTORS
  -> APPLY ADDITIVE SCHEMA DIFF
  -> REGISTER MODELS/FIELDS/EXTERNAL IDS
  -> LOAD SECURITY/GROUPS
  -> LOAD DATA IN MANIFEST ORDER
  -> RESOLVE VIEWS/ACTIONS/MENUS/ASSETS
  -> RUN POST-INSTALL MIGRATIONS/HOOKS
  -> VALIDATE REGISTRY AND SECURITY
  -> SMOKE TEST
  -> COMMIT MODULE STATE
  -> BUILD/PUBLISH NEW REGISTRY GENERATION
  -> RELEASE LOCK
```

Detailed rules:

- Module operations are serialized per database.
- Preflight must finish before schema mutation.
- Additive DDL and metadata updates occur in a controlled transaction when practical.
- Long backfills run as resumable migration jobs with durable cursor/checkpoint.
- External side effects are prohibited until module state commit.
- `post_init_hook` runs once after first install, not on every process boot.
- Hooks receive a typed context with limited capabilities, timeout and audit record.
- After commit, construct a new registry generation, run health checks, then atomically switch active pointer.
- A failed switch leaves the previous registry active and marks the database recovery-required if schema compatibility was broken.

### 13.5 Upgrade pipeline

- Compare installed version and target package version.
- Verify every intermediate migration path exists or a direct compatible migration is declared.
- Generate schema/data impact report.
- Run forward-only migration steps in explicit order.
- Add new columns nullable first; backfill in batches; validate; then add NOT NULL/unique constraint.
- Rename by explicit mapping; preserve data.
- Type changes require conversion function and rollback/backup policy.
- Column/table removal requires deprecation window and explicit approval.
- Revalidate domains, views, actions, security and compute graph.
- Rebuild registry and invalidate affected caches/assets.
- Record operation report: input version, target version, checksums, migration IDs, elapsed time, warnings and result.

### 13.6 Uninstall pipeline

Uninstall MUST first calculate:

- dependent addon closure;
- addon-owned models/tables/columns;
- external-ID-owned metadata/data records;
- references from other installed addons;
- foreign key impact;
- business data volume and attachment volume;
- generated vs customized metadata;
- data retention/export requirements.

Policies per model:

- `preserve`: keep table/data, detach addon metadata only if schema remains supported;
- `archive`: retain records and mark archived/decommissioned;
- `export_then_delete`: require export artifact and signed approval;
- `delete_empty_only`: delete only if table is empty;
- `explicit_destructive`: delete only after impact report and approval.

No global `DROP TABLE` based only on module ownership. If a table is shared or extended by another addon, preserve it. Remove module-owned external IDs and metadata only after dependency resolution. Rollback must restore module metadata/registry and avoid orphaned business data.

### 13.7 Concurrency and recovery

- Acquire database-scoped advisory lock and bounded lock timeout.
- Reject concurrent install/upgrade/uninstall on the same database.
- Worker jobs for a database either pause or pin an old compatible registry generation according to migration policy.
- Store phase/checkpoint so interrupted operations can resume or rollback deterministically.
- Provide `module operation status`, `plan`, `resume`, `rollback`, `verify` CLI commands.
- No partially published module registry.

## 14. Database provisioning and ERP onboarding

### 14.1 Separate the two onboarding systems

**Platform provisioning** creates tenant/database/technical identity, encryption keys, storage namespace, database connection, runtime secrets and plan entitlement.

**ERP onboarding** configures the actual business environment: company, country, currency, localization, users, apps, chart of accounts, tax, warehouses, document sequences and operating defaults.

These flows MUST have separate state machines and APIs.

### 14.2 Platform provisioning stages

1. Validate tenant identity and subscription/entitlement.
2. Allocate database and tenant isolation mode.
3. Create DB role with least privilege; enable required extensions.
4. Configure DB pool, backups and object storage namespace.
5. Generate tenant-scoped encryption material and secrets.
6. Initialize mandatory `base` and `web` runtime foundation.
7. Create initial system administrator using secure invite/password establishment flow.
8. Verify schema, registry, scheduler and worker health.
9. Publish tenant endpoint and mark platform tenant ready.

Provisioning must be idempotent, resumable and safe to retry. Secrets are never stored in module manifests or logs.

### 14.3 ERP first-run wizard

The ERP onboarding wizard should collect and validate:

1. Country/jurisdiction and legal company name.
2. Company address, registration/tax identifier and legal contact.
3. Main language, timezone, date/number format.
4. Functional currency and optional secondary currencies.
5. Fiscal year start and accounting policy.
6. Fiscal localization/chart of accounts and tax package.
7. Business profile/industry template.
8. Selected apps and required integrations.
9. Warehouses/locations/operating units where relevant.
10. Initial admin, role/group and invited users.
11. Document numbering and email sender/provider configuration.
12. Demo/sample data choice.
13. Final validation summary and activation.

Mandatory data must be validated before activating financial or stock operations. Users may save a draft and resume later.

### 14.4 Onboarding task engine

Each task contains:

- stable task key;
- owner addon;
- title/description/help reference;
- required/optional flag;
- precondition expression;
- validation command;
- completion command;
- dependency tasks;
- state (`todo`, `in_progress`, `blocked`, `done`, `skipped`, `failed`);
- idempotency key and completion timestamp.

Task graph supports dependency ordering and per-company completion. A setup wizard MUST be resumable, auditable and safe to rerun.

### 14.5 First-user role policy

- The first user is a system administrator only during bootstrap.
- Create predefined role groups with least privilege.
- Separate system administrator, application manager and operational users.
- Do not create a generic `all_permissions` role as the everyday user default.
- Enforce MFA/passkey/SSO policy as configured by platform owner.
- Invitation tokens are short-lived, single-use and stored hashed.

## 15. Odoo application and addon catalogue

This catalogue describes the target functional surface, not a guarantee that each item is in Odoo Community or in the public source tree. Each implementation package MUST carry `edition_scope`, `availability`, `external_service_dependencies` and `license` metadata.

### 15.1 System and administration

| Application/capability | Feature scope | Technical package family |
|---|---|---|
| Database/system | database health, parameters, server operations, scheduled tasks, logs, profiler, module inventory, module install/update/remove | `base`, kernel, modules, observability |
| Users & access | users, groups, privileges, invitations, API keys, devices, session/device controls, identity checks | `base`, `auth_*` |
| Company | multi-company, branches, company hierarchy, allowed companies, shared records, company defaults | `base` |
| Languages/locales | languages, translations, timezone, date/number formatting, right-to-left support | `base`, localization |
| Master data | contacts, addresses, banks, countries, states, currencies, UoM, product categories, tags | `base`, `contacts`, `product`, `uom` |
| Configuration | settings, defaults, feature toggles, sequences, paper formats, mail servers, provider credentials | `base_setup`, `base` |
| Files | attachments, object storage, access token, checksum, preview, indexing and retention | `base`, `attachment_indexation`, storage adapters |
| Import/export | CSV/XLSX mapping, validation preview, error file, export profile, scheduled export | `base_import`, export services |
| Search UX | filters, favorites, group by, saved searches, search panel | `web`, `base` |
| Automation | triggers, conditions, server commands, time rules, activities, retries | `base_automation`, workflow |
| Onboarding | app setup checklist, progress, guided tours, completion states | `onboarding`, `web_tour` |
| Audit/observability | logs, trace, access decisions, module operation history, performance profiling | `observability`, base metadata |

### 15.2 CRM and Sales

| Capability | Required feature set |
|---|---|
| CRM | lead/opportunity, pipelines, stages, teams, assignment rules, lead scoring, activities, lost reasons, deduplication, merge, forecast, sales analysis |
| Lead acquisition | web forms, email alias, imports, campaign attribution, UTM, source/medium/campaign, enrichment adapter (optional paid service) |
| Customer management | contacts, companies, addresses, contacts hierarchy, tags, credit/payment context, communication history |
| Quotations | quotation templates, product lines, optional products, variants, pricelists, discount policy, tax, shipping, validity, signature/payment option |
| Sales orders | confirm, delivery linkage, invoice policy, partial invoicing, cancellation, returns/refunds linkage, margin and sales teams |
| Subscription | recurring plan, billing cycle, renewals, automatic invoicing, upgrade/downgrade, churn, payment retries, contract dates |
| Rental | products/assets, quotation, availability, pickup/return schedule, late return, deposit and rental pricing |
| Sales commission | team targets, salespersons, incentive rules and payout integration (optional module) |
| Customer portal | order history, quotations, payments, invoice downloads, delivery status and support messages |

### 15.3 Finance and Accounting

| Capability | Required feature set |
|---|---|
| Invoicing | customer/vendor invoices, credit/debit notes, recurring invoices, payment terms, tax calculation, PDF, reminders |
| General ledger | chart of accounts, journals, journal entries, debit/credit, posting, reversal, opening balances, lock dates, period close |
| Accounts receivable | customer ledger, aging, reconciliation, follow-up levels, credit control |
| Accounts payable | vendor bills, due dates, payment batches, approval and reconciliation |
| Bank/cash | bank journals, statement import, bank reconciliation, cash journal, payment methods |
| Tax engine | tax grids, tax repartition, tax-included/excluded, withholding, fiscal position, tax report and localization |
| Analytic accounting | analytic accounts/plans, distribution models, budget/actual, analytic tags and allocations |
| Multi-currency | currency rates, exchange differences, foreign currency valuation, rounding and revaluation |
| Fixed assets | asset categories, depreciation methods, depreciation schedules, disposal and asset journal entries |
| Expense | employee expenses, policies, receipts, approval, reimbursement and posting |
| Cost accounting | landed costs, stock valuation linkage, COGS, margin and analytic cost |
| E-invoicing/EDI | XML/UBL/Peppol or jurisdiction provider adapters, signing, submission, response, cancellation and audit evidence |
| Reporting | trial balance, general ledger, profit/loss, balance sheet, cash flow, tax reports, aging and analytic reports |

**Accounting invariants:** posted journal entries balance; posted entries are immutable except controlled reversal/correction; locked fiscal periods reject backdated posting; currency rounding is explicit; every tax result is traceable to source/tax configuration; reconciliation is auditable; financial sequence rules are company/journal scoped.

### 15.4 Purchase and supplier management

- supplier master and pricelists;
- RFQ and tender/alternative quotations;
- purchase agreements/requisition framework;
- purchase order approval;
- blanket orders and vendor contracts;
- product/vendor lead times;
- receipts and three-way matching;
- vendor bills and payment linkage;
- subcontracting/dropship purchase flows;
- landed cost and purchase analysis;
- purchase returns and vendor credits.

### 15.5 Inventory and logistics

- product template/variant, categories, attributes, UoM and packaging;
- warehouse, locations, routes and putaway rules;
- receipts, deliveries, internal transfers and resupply;
- stock moves, move lines, reservations and availability;
- lots, serial numbers and expiration dates;
- inventory adjustment and cycle counting;
- replenishment, min/max, reordering rules and MTO;
- barcode nomenclature and mobile scanner flows;
- picking waves/batches and shipping labels;
- carrier rates, delivery tracking and returns;
- dropshipping, cross-dock and consignment;
- inventory valuation (FIFO/AVCO/standard as configured), accounting entries and landed cost;
- traceability, stock history and forecasted quantity.

**Stock invariants:** stock on hand is derived from validated movements; no negative stock unless explicit policy allows it; reservation is concurrency-safe; lot/serial traceability is immutable; valuation and accounting postings reconcile; return/cancel operations create traceable compensating movements rather than silently rewriting posted history.

### 15.6 Manufacturing, PLM, Quality and Maintenance

- bills of materials, multi-level BOM and variants;
- manufacturing orders, work orders and work centers;
- routing, operation steps, capacity, calendars and productivity;
- component reservation, consumption and finished goods;
- by-products, scrap, subcontracting and repair;
- planning/MPS and replenishment integration;
- production costing and variance;
- engineering change orders and BOM versioning (PLM capability);
- quality control points, checks, alerts and failure disposition;
- equipment, preventive maintenance, corrective requests and MTBF/MTTR.

### 15.7 Point of Sale and Retail

- POS configuration, sessions, opening/closing control and cashbox;
- product catalog, variants, barcode, price lists, tax and discount;
- order/cart, split/merge bill, refunds and returns;
- cash/card/bank/payment terminal/provider adapters;
- restaurant tables, floors, order course and kitchen display routing;
- offline order queue and synchronization conflict policy;
- customer loyalty, coupons, gift cards and eWallet;
- POS-stock/real-time stock linkage and POS accounting;
- self-order/kiosk/QR menu capabilities;
- receipt/email invoice and daily closing report.

POS offline synchronization MUST be idempotent and reconcile device sequence numbers. Payments MUST be finalized against provider transaction references; never infer payment success from a frontend callback alone.

### 15.8 Project, Services and Field Operations

- projects, stages, milestones and tasks;
- sub-tasks, dependencies, recurring tasks and templates;
- task assignment, timesheets, planning and workload;
- project profitability, budgets and analytic account linkage;
- billable time/material/fixed-price services;
- sales-to-project automation;
- helpdesk/ticketing if delivered as separate product package;
- field service scheduling, worksheet and onsite parts;
- customer ratings, service SLA and activity follow-up.

### 15.9 Human Resources

- employee directory, department, job and manager hierarchy;
- contracts and employment history;
- recruitment, applicant stages, interview and offer;
- skills, certifications and training;
- attendance, check-in/out, overtime and kiosk;
- leaves/holidays, allocations, approvals and accrual;
- work entries and work schedules;
- planning/resource allocation;
- timesheets and analytic cost;
- expenses and reimbursements;
- fleet/vehicle and assignment;
- payroll capability (edition/localization-specific; separate package);
- employee portal, appraisal and referral capabilities where supported.

### 15.10 Marketing, Events and Customer Engagement

- email marketing, audience lists, templates, campaigns and delivery metrics;
- SMS campaign and provider adapter;
- marketing automation journeys, triggers and segments;
- social account integration, scheduling and tracking;
- event registration, ticket sales, booths, sessions and attendee check-in;
- surveys, forms, scoring, certification and CRM integration;
- loyalty, coupons, referral and rewards;
- link tracking, UTM attribution and campaign analytics.

### 15.11 Website, eCommerce, eLearning and Portal

- website builder, pages, themes, snippets, menus and multilingual content;
- SEO, redirects, domain, sitemap and analytics;
- product catalog, category, variant, stock/price synchronization;
- cart, checkout, shipping, payment and order lifecycle;
- wishlists, compare, reviews, coupons and abandoned cart;
- blog, forum, live chat and contact forms;
- eLearning courses, slides, quizzes, certifications and access rules;
- portal account, documents, quotations, invoices, tickets and project shares.

Website builder and commerce are separate application capabilities but share the same identity, product, pricing, payment, file and content primitives.

### 15.12 Documents, Sign, Spreadsheet and Productivity

- document workspace, folders, tags, versioning and access rights;
- document ingestion, OCR adapter (optional), indexing and retention;
- sign templates, signing order, signer identity and evidence log;
- spreadsheet data source, formulas, pivots, charts and dashboard;
- Discuss/DM/group channels, voice/video integration adapters;
- calendar, meeting, room/resource availability;
- notes, knowledge base and internal content (as separate capabilities);
- dashboard cards, KPI views and saved reports.

### 15.13 Integration and platform services

- email SMTP/IMAP/POP gateways;
- OAuth/SSO, LDAP and passkeys;
- Google/Microsoft calendar/mail/address integration;
- payment providers (adapter per provider and region);
- shipping/carrier adapters;
- EDI/e-invoice adapters;
- cloud storage adapters;
- IoT/barcode/printer devices;
- geolocation and address autocomplete;
- API key, REST/RPC API and webhook management;
- monitoring, backup and restore;
- license/edition entitlement and service usage meter.

### 15.14 Representative technical addon map (Odoo 20 public source)

The package identifiers below are concrete upstream reference names from the public `20.0` source tree. They are a representative implementation map, not a claim that every package is a separate user-facing app or included in every edition.

| Domain | Representative technical addons | Capability split |
|---|---|---|
| Base/web runtime | `base`, `base_setup`, `web`, `web_tour`, `web_hierarchy`, `onboarding` | System metadata, configuration, backend client, tours, hierarchy UI, onboarding |
| Authentication | `auth_signup`, `auth_oauth`, `auth_ldap`, `auth_passkey`, `auth_totp`, `auth_timeout`, `auth_password_policy` | Signup/invitation, OAuth, LDAP, passkey, MFA, session timeout and password policy |
| Mail/collaboration | `mail`, `mail_bot`, `mail_group`, `mail_plugin`, `mail_tracking`, `mail_tracking_sms`, `bus`, `im_livechat`, `sms`, `sms_twilio` | Chatter, Discuss, group channels, mail plugins, tracking, real-time, live chat and SMS providers |
| Contacts/master data | `contacts`, `base_address_extended`, `base_geolocalize`, `base_iban`, `base_vat`, `partner_autocomplete` | Contact UX, address extensions, geolocation, bank/tax validation and enrichment adapter |
| CRM | `crm`, `sales_team`, `crm_sms`, `crm_livechat`, `crm_iap_enrich`, `crm_iap_mine`, `crm_sale_project` | Pipeline, teams, communications, enrichment/mining service adapters and CRM bridges |
| Sales | `sale`, `sale_management`, `sale_crm`, `sale_stock`, `sale_service`, `sale_mrp`, `sale_project`, `sale_timesheet`, `sale_expense`, `sale_margin`, `sale_loyalty`, `sale_pdf_quote_builder` | Quotations/orders, CRM, delivery, services, manufacturing, project, billing time, expenses, margin and loyalty |
| Accounting | `account`, `analytic`, `account_payment`, `account_edi`, `account_edi_ubl_cii`, `account_debit_note`, `account_check_printing`, `account_fleet`, `account_peppol`, `account_qr_code_sepa` | Ledger, analytic, payment, EDI, debit notes, cheque printing, fleet accounting, Peppol and QR payment formats |
| Purchase | `purchase`, `purchase_stock`, `purchase_mrp`, `purchase_requisition`, `purchase_product_matrix`, `purchase_alternative`, `purchase_repair` | RFQ/order, receipt integration, manufacturing replenishment, tenders/requisitions, variants, alternatives and repair |
| Inventory/logistics | `stock`, `stock_account`, `stock_delivery`, `stock_dropshipping`, `stock_landed_costs`, `stock_picking_batch`, `stock_maintenance`, `stock_fleet`, `stock_sms`, `barcodes`, `barcodes_gs1_nomenclature`, `delivery` | Warehouse/locations/moves, valuation, carrier, dropship, landed cost, batch picking, maintenance/fleet, barcode and delivery adapters |
| Manufacturing | `mrp`, `mrp_account`, `mrp_repair`, `mrp_subcontracting`, `mrp_subcontracting_purchase`, `mrp_subcontracting_dropshipping`, `mrp_landed_costs`, `mrp_product_expiry`, `mrp_delivery` | BOM/work orders, costing, repair, subcontract flows, landed cost, expiry and delivery linkage |
| POS | `point_of_sale`, `pos_restaurant`, `pos_hr`, `pos_stock`, `pos_sale`, `pos_loyalty`, `pos_discount`, `pos_online_payment`, `pos_self_order`, `pos_self_order_sale`, `pos_self_order_sms` | Retail sessions, restaurant, staff, inventory, sales linkage, loyalty, discount, online payment and self-order |
| HR | `hr`, `hr_attendance`, `hr_holidays`, `hr_expense`, `hr_recruitment`, `hr_skills`, `hr_timesheet`, `hr_work_entry`, `hr_fleet`, `hr_maintenance`, `resource`, `resource_mail` | Employees, attendance, leave, expenses, recruitment, skills, timesheets, work entries, fleet and resource calendars |
| Project/services | `project`, `project_account`, `project_purchase`, `project_stock`, `project_mrp`, `project_hr_expense`, `project_sale_expense`, `project_timesheet_holidays`, `project_todo` | Tasks/projects, analytic profitability, procurement/materials, manufacturing, expenses, holidays and project todo |
| Events/surveys | `event`, `event_booth`, `event_sale`, `event_crm`, `event_sms`, `survey`, `survey_crm`, `calendar`, `calendar_sms` | Events/tickets, booths, sales/CRM/SMS bridges, surveys, calendar and scheduling |
| Marketing | `mass_mailing`, `mass_mailing_crm`, `mass_mailing_sms`, `mass_mailing_event`, `mass_mailing_sale`, `marketing_card`, `social_media`, `link_tracker`, `utm`, `loyalty`, `gamification` | Email/SMS campaigns, event/sales bridges, content cards, social media, UTM/link tracking, reward and gamification |
| Website/eCommerce | `website`, `website_sale`, `website_blog`, `website_forum`, `website_livechat`, `website_crm`, `website_event`, `website_slides`, `website_payment`, `website_sale_stock`, `website_sale_loyalty`, `website_sale_mrp` | Website builder, commerce, blog/forum/live chat, CRM/event/eLearning, payment, stock/loyalty/manufacturing bridges |
| Productivity/data | `portal`, `portal_rating`, `spreadsheet`, `spreadsheet_dashboard`, `spreadsheet_account`, `spreadsheet_dashboard_sale`, `attachment_indexation`, `data_recycle`, `digest`, `board`, `rating` | Portal, ratings, spreadsheets, dashboards, attachment search, data cleanup, digests and KPI boards |
| Payment providers | `payment`, `payment_stripe`, `payment_paypal`, `payment_adyen`, `payment_mollie`, `payment_xendit`, `payment_razorpay`, `payment_worldline`, `payment_custom` | Payment abstraction plus provider-specific adapters; providers are not interchangeable and availability is region/contract dependent |
| Storage/communications | `cloud_storage`, `cloud_storage_azure`, `cloud_storage_google`, `google_account`, `google_calendar`, `google_gmail`, `microsoft_account`, `microsoft_calendar`, `microsoft_outlook`, `certificate`, `iot_drivers`, `iot_webserial` | Object storage adapters, Google/Microsoft integration, certificate infrastructure and IoT/browser device adapters |
| Localization | `l10n_id`, `l10n_id_efaktur_coretax`, `l10n_id_pos`, `l10n_ae`, `l10n_au`, `l10n_be`, `l10n_br`, `l10n_de`, `l10n_fr`, `l10n_in`, `l10n_jp`, `l10n_my`, `l10n_sg`, `l10n_uk`, `l10n_us`, `l10n_vn` | Country chart/tax/local documents and jurisdiction-specific EDI; each country pack has its own dependencies and compliance scope |

**Package implementation rule:** never copy every feature into one monolithic `sales` or `accounting` addon. Build a stable domain core and split bridges/adapters into link addons (for example `sale_crm`, `sale_stock`, `sale_project`, `purchase_stock`). Link addons declare dependencies on both sides and may use `auto_install` only when the integration should appear automatically after both capabilities are installed.

### 15.15 Localization and edition matrix

Each catalogue entry MUST specify:

```text
technical_name
product_name
capability_group
community_source: yes | no | partial | unknown
enterprise_scope: yes | no | partial | unknown
third_party_required: yes | no
external_service_required: yes | no
license
country_scope
core_compatibility
feature_flags
```

Never mark a capability “included” solely because it appears on Odoo's marketing app page. Cross-check public source, edition package, external service and jurisdiction needs.

## 16. Indonesia localization requirements

Treat Indonesia as a jurisdiction package layered on the accounting, tax, payment and POS domain—not as hardcoded conditions inside base or account kernel.

### 16.1 Verified Odoo 20 reference package family

The Odoo 20 Indonesia documentation identifies:

- `l10n_id`: Indonesian accounting localization;
- `l10n_id_efaktur`: e-Faktur export capability listed in the documentation;
- `l10n_id_efaktur_coretax`: Coretax XML generation;
- `l10n_id_pos`: Indonesia POS localization;
- `l10n_id_pos_self_order_qris`: QRIS self-order capability appears in the public source branch.

Package availability and exact technical module names MUST be verified against the target Odoo 20 source/edition distribution at integration time. Documentation and source branch can differ in packaging. See official Indonesia localization docs.

### 16.2 Indonesia accounting and tax onboarding

- legal entity and tax identifiers;
- chart of accounts and tax structure;
- NPWP/NIK partner/company fields and validation;
- PKP status and counterparty eligibility;
- tax mappings and transaction code catalog;
- product tax and e-Faktur product codes;
- UoM and e-Faktur UoM code mapping;
- e-Faktur/Coretax XML generation, batch generation and artifact immutability;
- tax invoice numbers generated by the authoritative tax system where applicable;
- audit of generated XML, original file and subsequent re-downloads;
- localization version and source update date.

### 16.3 QRIS

- provider credential and merchant ID are stored in secrets vault, never plain configuration export;
- merchant/bank account must be country-validated;
- bank journal and recipient account must be linked explicitly;
- QR code expiry is provider-policy driven; Odoo docs state 30 minutes for its documented QRIS integration;
- dynamic QR is exposed only through authorized payment/portal flow where required;
- payment confirmation must be verified through server-to-server provider status/webhook reconciliation, not QR display or client response;
- duplicate callbacks are deduplicated by provider transaction ID;
- timeout/expiry/failed states are explicit and reconcilable.

Tax rules and electronic invoice schemas change. Localization packages MUST have effective dates, schema version, test fixtures and official-source update process. Do not embed current tax percentages/rates as immutable application constants.

## 17. API, service and event architecture

### 17.1 API surfaces

- Internal ORM API: recordsets/environment; not exposed to browsers directly.
- Application RPC: model CRUD, metadata and registered commands only.
- REST API: resource endpoints for integration clients; versioned.
- Webhooks: inbound signed events and outbound subscribed events.
- CLI: administration and operations; local/admin auth only.
- Connector adapters: typed provider interface.

### 17.2 Security and behavior

Every request includes resolved database, tenant, principal, active company, language, timezone, request ID and registry generation. Request payload never controls those trusted attributes directly.

Each mutation supports:

- input schema validation;
- explicit policy check;
- transaction scope;
- idempotency key for retryable operations;
- request correlation ID;
- audit classification;
- result/error schema;
- rate/concurrency limits.

### 17.3 Event/outbox design

Write business state and outbox event in the same DB transaction. Worker claims outbox rows with lease, publishes to internal bus/provider, records attempt/result and retries with exponential backoff. Consumers use inbox/deduplication keys. At-least-once delivery is assumed; exactly-once side effects are not promised.

### 17.4 Event taxonomy

- domain events: `sale.order.confirmed`, `stock.picking.done`, `account.move.posted`;
- integration events: `payment.provider.confirmed`, `carrier.label.created`;
- lifecycle events: `module.installed`, `module.upgraded`, `company.onboarded`;
- system events: `user.invited`, `access.policy.changed`, `attachment.scanned`.

Event schema is versioned. Event consumers are independent addons/workers. Never publish a domain event before its transaction commits.

## 18. Reports, import/export and documents

### 18.1 Reports

- report action maps model and template;
- HTML/PDF output, paper formats, headers/footers and company branding;
- template inheritance and localization;
- attachment reuse for legally immutable outputs;
- batch generation and queue-backed long reports;
- access checks before rendering and before download;
- report parameters are typed and bounded;
- file metadata includes checksum and creation context.

### 18.2 Import

1. identify file/type/size and encoding;
2. detect header and map fields;
3. validate target model/fields/security;
4. preview sample and conversion warnings;
5. normalize relation values and date/locale/decimal formats;
6. perform dry-run validation;
7. commit in batches with row-level result ledger;
8. allow retry of failed rows only when idempotency is available.

Import MUST NOT bypass model constraints, record rules or tenant checks. Large import jobs are asynchronous and restartable.

### 18.3 Export

- requested fields must be accessible;
- filters/domains must run under user policy;
- file size/row count limits and async export;
- exported files have retention and access expiry;
- sensitive field export may require additional privilege and audit.

## 19. Observability, reliability and operations

### 19.1 Required signals

- request latency/error/throughput by route, addon and model;
- SQL time/query count and slow query traces;
- ORM cache hit/miss/prefetch counts;
- registry build time/generation/hash;
- module install/upgrade/uninstall phase timing;
- worker queue lag, retry and dead-letter counts;
- scheduled job duration/failure/consecutive failure state;
- email/payment/webhook delivery states;
- authorization denials and privileged bypass events;
- tenant/database resource usage.

### 19.2 Logging

Use structured logs with `request_id`, `tenant_id`, `database_id`, `user_id`, `addon`, `model`, `operation`, `registry_generation` and `duration`. Do not log credentials, session tokens, full payment details or sensitive payloads. Audit logs are append-only or tamper-evident.

### 19.3 Backup and restore

- automated DB backups and object-storage backups;
- point-in-time recovery where supported;
- backup encryption and retention policy;
- periodic restore drills;
- database and object-storage consistency verification;
- pre-upgrade snapshot;
- tenant export/deletion workflow.

### 19.4 Deployment

- pin runtime, addon code and migration checksums;
- staged deployment and health check;
- support N-1 registry compatibility only when schema changes are backward compatible;
- do not run old worker code against incompatible schema;
- rolling upgrade must pause jobs touching incompatible models;
- feature flags gate incomplete capabilities;
- database migration and frontend asset deployment are coordinated.

## 20. Testing and quality gates

### 20.1 Required test layers

- descriptor validation tests;
- registry composition and inheritance tests;
- ORM CRUD/relations/domain/compute/cache/prefetch tests;
- database schema generation/diff/migration tests;
- `ir.access` permission/restriction combination tests;
- tenant/company boundary and RLS tests;
- view inheritance and renderer contract tests;
- addon install/update/uninstall/reinstall/rollback tests;
- onboarding resumability/idempotency tests;
- workflow and financial invariant tests;
- worker retry/outbox/inbox tests;
- API schema/auth/idempotency tests;
- load/performance and soak tests;
- full end-to-end sales-to-cash, procure-to-pay, inventory, manufacturing and POS flows.

### 20.2 Security test matrix

For every model and exposed command test:

- anonymous/public user;
- portal user;
- internal user without model grant;
- user with read-only grant;
- user with owner/team domain;
- manager with broader grant;
- global restriction failure;
- field-restricted group;
- cross-company relation;
- cross-tenant record ID guessing;
- direct API call bypassing UI;
- bulk operation and relational command;
- export/report/attachment access;
- privileged service capability audit.

### 20.3 Performance budgets (initial targets)

Budgets are engineering targets, not claims about upstream Odoo:

- standard list page: p95 server-side metadata + first page query under 300 ms for a warm registry on baseline dataset;
- common CRUD mutation: p95 under 250 ms excluding external services;
- no N+1 query growth proportional to record count for supported prefetch paths;
- registry build is measurable and cached; no addon compilation per HTTP request;
- 100-row batch write should use bounded query count, not 100 independent transactions;
- background jobs are batch-bounded, checkpointed and restartable.

These values must be revised using deployment hardware and benchmark fixtures.

## 21. Architecture decisions (ADR register)

| ADR | Decision | Rationale | Consequence |
|---|---|---|---|
| ADR-001 | TypeScript descriptors + runtime; PostgreSQL storage | Keep addon model authoring aligned with target stack | Typed compiler/ORM required |
| ADR-002 | Metadata-driven module runtime | Runtime UI and metadata adapt to installed addons | Metadata schema is versioned API |
| ADR-003 | Thin model declarations | Remove repeated infrastructure boilerplate | Compiler/schema inference become critical |
| ADR-004 | Immutable registry generations | Prevent mixed old/new runtime during module operations | Requires registry build/swap mechanism |
| ADR-005 | DB-per-tenant preferred | Strong isolation and simpler query scope | Higher database count and provisioning cost |
| ADR-006 | Shared-DB tenancy only with mandatory scope + RLS | Defense in depth | Every storage/cache/file/job path must carry tenant key |
| ADR-007 | Default-deny access | Prevent accidental data exposure | Security data must ship with each exposed addon |
| ADR-008 | Odoo 20 `ir.access` reference model | Align with current upstream access-record model | OR permissions + AND global restrictions tested |
| ADR-009 | Canonical typed record data + CSV; constrained XML importer | Deterministic and typed data loading | YAML not a core format |
| ADR-010 | Generated views/actions for simple models | Zero boilerplate basic CRUD | Generator must preserve manual overrides |
| ADR-011 | Explicit commands for business side effects | Avoid unsafe generic method invocation | Service registry and command policy required |
| ADR-012 | Transactional outbox/inbox | Reliable external event integration | Async delivery is at-least-once |
| ADR-013 | Forward-only versioned migrations | Reproducible upgrades | Addon authors maintain migration tests |
| ADR-014 | Uninstall is data-policy driven | Avoid accidental business data loss | Uninstall requires impact report |
| ADR-015 | UI metadata is not authorization | Avoid client-only security | Every action rechecks server-side policy |
| ADR-016 | Localization is modular by jurisdiction | Keep legal variation out of core | Effective-date and regulatory update process |

## 22. Implementation plan — dependency-ordered waves

Each task is independently testable. Do not implement business apps before the underlying contract is stable.

### Wave 0 — Architecture locks and repository contracts

- W0.1 Create ADR index and this blueprint as canonical source.
- W0.2 Define package boundaries, dependency direction and lint rules.
- W0.3 Define database tenancy mode for initial deployment.
- W0.4 Define ID, naming, external-ID and addon version policy.
- W0.5 Define manifest JSON schema and addon SDK API.
- W0.6 Define module operation ledger and error taxonomy.
- W0.7 Pin Odoo 20 source commit and documentation snapshot used for comparisons.

**DoD:** no package cycle; manifests validate; policy decisions are recorded.

### Wave 1 — Kernel and database bootstrap

- W1.1 Environment/context/principal types.
- W1.2 Database connector, pool, transaction and savepoint wrapper.
- W1.3 Tenant resolution and database selection.
- W1.4 Registry generation interface and lock manager.
- W1.5 Base migration ledger and schema introspection.
- W1.6 CLI `db init`, `db check`, `db backup`, `db restore-check`.
- W1.7 Structured logging and request correlation.

**DoD:** empty DB boots deterministically; transaction and lock tests pass.

### Wave 2 — Descriptor compiler and ORM

- W2.1 Model/field DSL and schema validation.
- W2.2 Type mapping and identifier normalizer.
- W2.3 Model/field registry builder.
- W2.4 CRUD and batch create/write/unlink.
- W2.5 Many2one/One2many/Many2many and relational commands.
- W2.6 Domain AST and parameterized SQL compiler.
- W2.7 Recordset/environment API.
- W2.8 Defaults/required/selection/SQL constraints.
- W2.9 Compute graph, related fields, inverse/search support.
- W2.10 Cache and prefetch.
- W2.11 Company and tenant guards.
- W2.12 Optimistic version and concurrency tests.

**DoD:** simple addon model requires only model name + business fields; no manual DDL or CRUD routes.

### Wave 3 — Base metadata and system models

- W3.1 `ir.model`, `ir.model.fields`, selection metadata.
- W3.2 `ir.model.data` external IDs.
- W3.3 module catalog/dependency/exclusion metadata.
- W3.4 groups/privileges/users/company core.
- W3.5 `ir.access` engine.
- W3.6 views/actions/menus metadata.
- W3.7 sequence, cron, config parameters/defaults.
- W3.8 attachments, report paper formats and report metadata.
- W3.9 localization master data: language/country/currency/bank.
- W3.10 admin wizards and module operation history.

**DoD:** metadata itself is managed through ORM and has complete security tests.

### Wave 4 — Addon package manager and schema lifecycle

- W4.1 Package discovery and signature/checksum policy.
- W4.2 Manifest parser and compatibility validation.
- W4.3 Dependency solver and auto-install rules.
- W4.4 Ordered CSV/JSON/XML data loader.
- W4.5 External-ID ownership and noupdate semantics.
- W4.6 Install pipeline and operation ledger.
- W4.7 Upgrade/migration executor.
- W4.8 Uninstall impact analyzer/policies.
- W4.9 Rollback/recovery and concurrent operation lock.
- W4.10 CLI module list/plan/install/upgrade/uninstall/resume/verify.

**DoD:** install -> upgrade -> rollback -> uninstall -> reinstall works with fixture addons and preserved business data.

### Wave 5 — Generic web runtime

- W5.1 Server metadata API.
- W5.2 View descriptor parser and validator.
- W5.3 View inheritance resolver.
- W5.4 Auto-view generator and generated/custom override lineage.
- W5.5 List, form and search renderers.
- W5.6 Kanban/card and calendar renderer.
- W5.7 Graph/pivot and grouped aggregation.
- W5.8 Action/menu/navigation runtime.
- W5.9 Field widget registry and asset bundles.
- W5.10 Import/export UI and notification handling.

**DoD:** an addon with no custom frontend can operate basic CRUD through generated views and secure API.

### Wave 6 — Workflow, messaging and automation

- W6.1 Domain event/outbox/inbox.
- W6.2 State machine/transition engine.
- W6.3 Approval service.
- W6.4 Activity engine and scheduler.
- W6.5 Chatter/followers/message tracking.
- W6.6 Email template/gateway worker.
- W6.7 Discuss/realtime bus.
- W6.8 Automation rule engine and recursion guard.
- W6.9 Webhook delivery and retry.

**DoD:** state transitions, notifications and jobs are atomic/idempotent and audit logged.

### Wave 7 — Core business foundation

- W7.1 Contacts, companies, addresses, bank accounts and partner hierarchy.
- W7.2 Product/UoM/variants/pricelists/taxes primitives.
- W7.3 CRM pipeline/leads/activities.
- W7.4 Sales quotation/order and delivery/invoice links.
- W7.5 Purchase/vendor/RFQ/order/receipt flows.
- W7.6 Inventory locations/moves/reservation/traceability.
- W7.7 Accounting ledger, journal, invoice, payment and reconciliation.
- W7.8 Project/tasks/timesheets.
- W7.9 HR employee/resource/calendar baseline.
- W7.10 POS session/order/payment baseline.

**DoD:** end-to-end quote-to-cash, procure-to-pay, stock operation and POS close tests pass.

### Wave 8 — Indonesia and external integrations

- W8.1 Indonesia localization package and chart/tax data.
- W8.2 NPWP/NIK/PKP and partner/company field validation.
- W8.3 e-Faktur/Coretax XML export and immutable document archive.
- W8.4 QRIS adapter and payment reconciliation.
- W8.5 Email/SMTP/OAuth integrations.
- W8.6 Payment gateway adapter interface.
- W8.7 Carrier/shipping integration interface.
- W8.8 CSV/XLSX import/export hardening.

**DoD:** localization fixtures, provider sandbox tests and audit tests pass. Regulatory assertions require current official source review.

### Wave 9 — Advanced applications

- W9.1 Manufacturing/BOM/work centers.
- W9.2 Quality and maintenance.
- W9.3 PLM/ECO capability.
- W9.4 Subscription and rental.
- W9.5 Website/eCommerce/portal.
- W9.6 Marketing automation/events/surveys.
- W9.7 Documents/sign/spreadsheet/dashboard, according to edition/license decision.
- W9.8 Fleet/field service/helpdesk and optional industry packages.

**DoD:** each application installs independently, declares dependencies and passes module contract tests.

### Wave 10 — Scale and production hardening

- W10.1 Load and soak tests.
- W10.2 Query/index advisor and telemetry.
- W10.3 Backup/restore drills and tenant export.
- W10.4 Registry rolling deployment and worker compatibility.
- W10.5 Security review and penetration test.
- W10.6 Disaster recovery and operation runbooks.
- W10.7 License/edition/compliance audit.

**DoD:** production SLOs, restore objectives, isolation tests and rollback runbooks verified.

## 23. Non-negotiable engineering rules

1. Addon model declarations are business schema, not handwritten SQL schema.
2. No duplicated system audit fields in addon models.
3. No model receives CRUD grants by default.
4. No authorization is enforced only in frontend UI.
5. No arbitrary database-stored code execution.
6. No SQL string concatenation from user/domain input.
7. No business side effect through generic field writes when a guarded command is required.
8. No unbounded synchronous external provider call inside a DB transaction.
9. No module install without dependency, compatibility and external dependency preflight.
10. No concurrent module lifecycle operation on the same database.
11. No schema drop/data deletion on uninstall without impact report and explicit policy.
12. No data migration without version, checksum, deterministic replay policy and tests.
13. No public API endpoint may bypass ORM/policy for convenience.
14. No cache key may omit context that changes data visibility/value.
15. No accounting/stock operation may bypass its ledger/movement invariants.
16. No localization rate/tax/schema constant may be treated as permanent without effective-date ownership.
17. No registry generation is published before validation and smoke tests.
18. No code package is installed into production without trusted provenance and license review.
19. Every addon has an owner, support status, compatibility range and test suite.
20. Every business workflow has explicit cancellation, reversal or failure semantics.

## 24. Foundation acceptance criteria

### Model/ORM

- A simple model is declared with only name and business fields.
- Compiler generates table, fields, access-log columns and metadata.
- Relation types and inverse fields validate correctly.
- Domain SQL is parameterized and type validated.
- Recordsets preserve environment and cache/prefetch behavior.
- Compute dependency graph detects cycles and recomputes affected records in batch.
- Company/tenant constraints are enforced on direct CRUD and relational commands.

### Metadata/runtime

- Model/field/external-ID/module/view/action/menu/sequence/cron metadata are persisted.
- Registry generation is reproducible and immutable while serving requests.
- Generated views work without custom UI code.
- View inheritance fails safely for invalid locators.
- Action/command dispatch is explicitly allowlisted.

### Security

- No access grant means deny.
- Group permissions are OR-combined; global restrictions are AND-combined.
- Field restriction applies to metadata and direct read/write.
- Cross-company and cross-tenant ID guessing cannot return data.
- Attachment, report, export, action and background worker enforce the same policy.
- Privileged capability use is narrow and audited.

### Lifecycle

- Missing dependency, cyclic dependency, incompatible version and missing external library block installation before schema mutation.
- Install is ordered, deterministic and restartable.
- Data file replay does not duplicate records.
- Upgrade runs declared migrations exactly once and records checksums.
- Destructive migration requires explicit approval.
- Uninstall calculates impact and preserves data according to policy.
- Failure never leaves a partially published registry.

### Onboarding

- Platform provisioning and ERP onboarding are separate state machines.
- First-run wizard can resume after interruption.
- Country/localization/company/currency/timezone/tax requirements are validated.
- Admin identity uses secure invite/credential establishment.
- App install selection resolves addon dependency closure before changes.
- Demo data is opt-in and production-safe by default.

### Operations

- Backup/restore drill succeeds.
- Structured logs and module operation ledger identify failing phase.
- Worker delivery is idempotent and observable.
- Registry, schema and addon versions are reproducible from pinned artifacts.

## 25. Reference sources

### Official Odoo 20 documentation

- ORM API: https://www.odoo.com/documentation/20.0/developer/reference/backend/orm.html
- Module manifests: https://www.odoo.com/documentation/20.0/developer/reference/backend/module.html
- Security: https://www.odoo.com/documentation/20.0/developer/reference/backend/security.html
- Backend module tutorial: https://www.odoo.com/documentation/20.0/developer/tutorials/backend.html
- View records: https://www.odoo.com/documentation/20.0/developer/reference/user_interface/view_records.html
- View architectures: https://www.odoo.com/documentation/20.0/developer/reference/user_interface/view_architectures.html
- Actions: https://www.odoo.com/documentation/20.0/developer/reference/backend/actions.html
- CLI/module operations: https://www.odoo.com/documentation/20.0/developer/reference/cli.html
- Indonesia localization: https://www.odoo.com/documentation/20.0/applications/finance/fiscal_localizations/indonesia.html
- Odoo application catalogue: https://www.odoo.com/page/all-apps

### Public source references (pin commit SHA before implementation)

- Base addon manifest: https://github.com/odoo/odoo/blob/20.0/odoo/addons/base/__manifest__.py
- Base model registry/system models: https://github.com/odoo/odoo/tree/20.0/odoo/addons/base/models
- Odoo 20 access model: https://github.com/odoo/odoo/blob/20.0/odoo/addons/base/models/ir_access.py
- Odoo 20 module lifecycle: https://github.com/odoo/odoo/blob/20.0/odoo/addons/base/models/ir_module.py
- Odoo 20 model/field metadata: https://github.com/odoo/odoo/blob/20.0/odoo/addons/base/models/ir_model.py
- Public Community addons: https://github.com/odoo/odoo/tree/20.0/addons

### Research cautions

- Upstream source branch, official docs and commercial app catalogue may differ in module packaging and availability.
- Community/Enterprise/Online-only/third-party/service-backed status must be independently verified for every desired application.
- This blueprint intentionally defines target contracts. It is not a line-by-line specification of Odoo internals.
- Regulatory configuration (tax, e-invoice, payment scheme) requires a dated official-source review before production enablement.

---

**End of specification.**
