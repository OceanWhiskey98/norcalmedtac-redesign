# NorCal MedTac Documentation Index

Status: active documentation map

Last reviewed: 2026-07-12

## Source-of-truth order

1. `../project-brief.md` — product intent, UX, audiences, and class language.
2. `ai/BRAND_GUIDE.md` — brand identity and visual execution.
3. `../AGENTS.md` — repository and agent working rules.
4. `ai/PROJECT_CONTEXT.md` — current runtime snapshot.
5. `ai/ROADMAP.md` — milestone priority.
6. `ai/ARCHITECTURE_DECISIONS.md` — durable decisions.
7. `ai/KNOWN_RISKS.md` — open risks and accepted limitations.
8. Current code and branch state — final runtime authority.

## Active project documents

| Document | Purpose |
| --- | --- |
| `../README.md` | Developer onboarding and current architecture summary |
| `../project-brief.md` | Product, UX, content, and class-language source |
| `ai/BRAND_GUIDE.md` | Brand positioning, voice, visual system, and redesign rules |
| `ai/PROJECT_CONTEXT.md` | Current features, routes, data model, and limitations |
| `ai/ROADMAP.md` | Current and future milestones |
| `ai/ARCHITECTURE_DECISIONS.md` | Durable technical/product decisions |
| `ai/KNOWN_RISKS.md` | Risk register |
| `ai/DEPLOYMENT_READINESS_CHECKLIST.md` | Reusable release and production checks |
| `ai/PROJECT_BRIEF_ALIGNMENT.md` | Product/UX review checklist |
| `ai/OPERATOR_CHECKLISTS.md` | Technical session and validation checklists |

## Design decision documents

| Document | Purpose |
| --- | --- |
| `design/BRAND_MODERNIZATION_DIRECTIONS.md` | Obsidian Field selection and evaluated alternatives |

## Active staff and environment guides

| Document | Purpose |
| --- | --- |
| `operations/ENVIRONMENT_MATRIX.md` | Variable ownership across Vercel, Convex, and local workflows |
| `operations/CONVEX_WORKFLOW.md` | Registration, waitlist, roster, and inquiry operations |
| `operations/CLASS_ADMIN_GUIDE.md` | Guided scheduled-class editing |
| `operations/PAGE_ADMIN_GUIDE.md` | Guided singleton page and image editing |
| `../SANITY_SEEDING.md` | Explicit fallback content seed workflow |

## Agent workflow references

| Document | Purpose |
| --- | --- |
| `ai/CODEX_PROMPT_OPTIMIZATION_GUIDE.md` | Scoped prompt patterns |
| `ai/CHATGPT_PROJECT_USAGE_GUIDE.md` | Persistent project-context guidance |
| `ai/HANDOFF_TEMPLATE.md` | Session rollover template |
| `../CLAUDE.md` | Delegates Claude instructions to `AGENTS.md` and Convex guidance |

These references must use current source paths and must not override active
runtime or product documents.

## Archived plans

Files under `archive/` are completed or superseded implementation plans. They
are historical reference only:

- `archive/CMS_EDITABILITY_PLAN.md`
- `archive/CONVEX_MIGRATION_PLAN.md`
- `archive/SANITY_REVALIDATION_PLAN.md`

Do not use archived status, guardrails, environment claims, or implementation
steps as current instructions.

## Maintenance rules

- Update `ai/PROJECT_CONTEXT.md` when runtime behavior changes materially.
- Update `ai/ROADMAP.md` when milestone status or priority changes.
- Add or supersede an ADR when architecture intentionally changes.
- Update `ai/KNOWN_RISKS.md` when a risk is discovered, accepted, mitigated, or closed.
- Update operations guides when staff workflows change.
- Archive completed plans instead of leaving them active-looking.
- Record a last-reviewed date on active operational documents.
- Keep branch-specific state in handoffs, not active source-of-truth docs.
