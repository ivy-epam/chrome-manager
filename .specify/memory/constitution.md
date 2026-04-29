<!--
SYNC IMPACT REPORT
==================
Version change: (new) → 1.0.0
Added sections: Core Principles (I–V), Status Rules, Development Workflow, Governance
Removed sections: N/A (initial constitution)
Templates requiring updates:
  ✅ .specify/templates/plan-template.md — Constitution Check gates align with principles below
  ✅ .specify/templates/spec-template.md — no structural changes required
  ✅ .specify/templates/tasks-template.md — no structural changes required
Follow-up TODOs: none
-->

# Household Chore Manager Constitution

## Core Principles

### I. Frontend-Only, localStorage Persistence (NON-NEGOTIABLE)

This application MUST have no backend server, no database, and no network
requests. All data MUST be persisted exclusively in the browser's `localStorage`.
No authentication or user accounts are required. This constraint ensures zero
infrastructure cost and zero deployment complexity.

### II. Single Storage Interface via useChores Hook (NON-NEGOTIABLE)

All reads from and writes to `localStorage` MUST go through the single custom
hook `src/hooks/useChores.ts`. No component, utility, or other hook may access
`localStorage` directly. This ensures storage logic is centralised and can be
refactored or replaced in one place.

### III. Derived Data Must Never Be Stored

The fields `nextDueDate`, `daysUntilDue`, and `status` are derived values.
They MUST be computed at render time from stored task data and MUST NOT be
persisted. Storing derived data creates stale-data bugs and is forbidden.

### IV. Business Logic Lives in Pure Utility Functions

All date arithmetic and status calculation logic MUST reside in pure functions
under `src/utils/`. Components MUST NOT contain business logic. This makes
logic independently testable and keeps components declarative.

### V. TypeScript Strict Mode — No `any`

The project MUST be compiled with `strict: true` in `tsconfig.json`. Use of
the `any` type is forbidden. Prefer functional components and hooks; class
components are not permitted.

## Status Rules (NON-NEGOTIABLE)

These rules are the single source of truth for task status and MUST be
implemented exactly as specified. No implementation step may deviate from them.

| Condition | Status | UI signal |
|-----------|--------|-----------|
| `lastCompletedDate === null` | Pending | `gray-100` row bg, `gray-400` text |
| `daysUntilDue < 0` | Overdue | `yellow-400` row bg, `yellow-900` text |
| `daysUntilDue <= 2` | Due soon | `yellow-200` row bg, `yellow-800` text |
| `daysUntilDue > 2` | OK | `yellow-50` row bg, `yellow-700` text |

**Overdue recovery rule**: When a task is marked done, `nextDueDate = today + intervalDays`,
regardless of how overdue it was (forgives missed cycles).

**Pending tasks**: MUST show no due date and no "days until" value in the UI.

## Development Workflow

**Tech stack**: React 18 + TypeScript + Vite + Tailwind CSS + date-fns.
No other UI frameworks or state management libraries are permitted without
amending this constitution.

**UI/UX constraints** (non-negotiable):
- Overall tone is green; Tailwind `teal-500` MUST be used for all interactive
  chrome: buttons, active tab indicator, focus rings.
- Status is communicated exclusively through row background tint (yellow severity
  scale defined in Status Rules above). No traffic-light red/green status colors.
- Navigation: bottom tab bar (mobile-style) with two tabs — Tasks and Dashboard.
- Task items MUST be rendered as compact table rows, not cards.
- Add/edit forms MUST expand inline within the list. Modals are forbidden.
- Buttons MUST use `rounded-full` (pill shape). Containers MUST use `rounded-2xl`.
- System font stack MUST be used. External font loading (e.g. Google Fonts) is
  forbidden.

**Folder conventions**:
- `src/types/` — TypeScript types
- `src/utils/` — pure business logic functions
- `src/hooks/` — custom hooks (useChores is the only storage hook)
- `src/components/` — React components

## Governance

This constitution supersedes all other project practices and coding conventions.
Any implementation step, plan, or task that conflicts with a principle in this
document MUST be revised before proceeding.

**Amendment procedure**: Amendments require an updated version number (semantic
versioning), a recorded rationale, and a Sync Impact Report embedded as an HTML
comment at the top of this file.

**Versioning policy**:
- MAJOR — backward-incompatible removal or redefinition of a principle
- MINOR — new principle or section added
- PATCH — clarification, wording fix, non-semantic refinement

**Compliance**: Every `/speckit.plan` execution MUST include a Constitution Check
gate that verifies the proposed implementation does not violate any principle
listed here.

**Version**: 1.0.0 | **Ratified**: 2026-04-29 | **Last Amended**: 2026-04-29
