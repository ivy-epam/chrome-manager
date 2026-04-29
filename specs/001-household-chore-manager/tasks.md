---
description: "Task list template for feature implementation"
---

# Tasks: Household Chore Manager

**Input**: Design documents from `specs/001-household-chore-manager/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ui-contracts.md ✅

**Tests**: Not requested in specification — no test tasks generated.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths are included in all task descriptions

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Scaffold the Vite + React + TypeScript project, install all dependencies, and configure tooling. All Phase 2+ tasks depend on these.

- [x] T001 Initialize Vite + React + TypeScript project at repository root using `npm create vite@latest . -- --template react-ts`; remove boilerplate files (src/App.css, src/assets/, vite.svg, react.svg)
- [x] T002 Install all npm dependencies in one pass: `npm install date-fns` and `npm install -D tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/user-event jsdom @vitejs/plugin-react`
- [x] T003 Configure Tailwind CSS 3: run `npx tailwindcss init -p` to generate tailwind.config.js and postcss.config.js; set content paths to `./index.html` and `./src/**/*.{ts,tsx}`; extend `theme.fontFamily.sans` with system font stack `['-apple-system','BlinkMacSystemFont','Segoe UI','Roboto','sans-serif']`; replace contents of src/index.css with the three `@tailwind` directives
- [x] T004 Configure tsconfig.json: set `"strict": true` under compilerOptions; update vite.config.ts to add a `test` block with `environment: 'jsdom'` and `globals: true` for Vitest

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, utilities, the storage hook, and app shell. MUST be complete before any user story phase can begin.

- [x] T005 Create src/types/task.ts — define and export: `Task` interface (id, name, intervalDays, lastCompletedDate, createdAt), `DerivedTask` extending Task (nextDueDate, daysUntilDue, status), `TaskStatus` union type (`'pending' | 'overdue' | 'due-soon' | 'ok'`), `TaskInput` interface (name, intervalDays), `ValidationResult` interface (ok, error?)
- [x] T006 [P] Implement src/utils/dates.ts — export five pure functions: `computeNextDue(lastCompletedDate, intervalDays)` returns ISO string or null; `getDaysUntil(nextDueDate)` returns number or null using `differenceInCalendarDays` against `startOfDay(new Date())`; `getStatus(lastCompletedDate, daysUntilDue)` returns TaskStatus per constitution rules; `deriveTask(task)` returns DerivedTask; `sortByUrgency(tasks)` returns DerivedTask[] sorted overdue→pending→due-soon→ok per FR-006
- [x] T007 [P] Implement src/utils/statusStyles.ts — export `STATUS_STYLES` as `Record<TaskStatus, { row: string; text: string; label: string }>` with exact Tailwind classes: overdue `bg-yellow-400`/`text-yellow-900`/`'Overdue'`; pending `bg-gray-100`/`text-gray-400`/`'Pending'`; due-soon `bg-yellow-200`/`text-yellow-800`/`'Due soon'`; ok `bg-yellow-50`/`text-yellow-700`/`'OK'`
- [x] T008 Implement src/hooks/useChores.ts — on mount load Task[] from localStorage key `'chore-manager-tasks'` (JSON.parse in try/catch; on error return [] and console.warn); on every tasks state change write back via useEffect; expose: `tasks: Task[]`, `add(input)` (validate name non-empty trimmed, name case-insensitive unique, intervalDays integer ≥ 1; on pass append task with crypto.randomUUID() id and today ISO createdAt), `update(id, input)` (same validations excluding self for uniqueness), `remove(id)`, `markDone(id)` (sets lastCompletedDate to today ISO)
- [x] T009 Implement src/components/BottomNav.tsx — fixed `bottom-0 w-full` bar; two tabs: "Dashboard" (left) and "Tasks" (right); active tab shows teal-500 text and `border-t-2 border-teal-500`; inactive shows `text-gray-400`; receives `activeTab: 'dashboard' | 'tasks'` and `onTabChange` props
- [x] T010 Implement src/App.tsx — `activeTab` state defaulting to `'dashboard'`; mount `useChores` and destructure all actions; render `BottomNav` fixed at bottom; conditionally render `TasksTab` or `DashboardTab`; wrap content in `max-w-lg mx-auto pb-16 min-h-screen bg-gray-50` container

---

## Phase 3: User Story 1 — Manage Task Definitions (P1)

**Story goal**: User can add a chore with a name and interval, edit either field, and delete with inline confirmation. All changes persist and reflect immediately in the task list.

**Independent test criteria**: Navigate to the Tasks tab. Add a new task "Vacuum floors" every 7 days — it appears in the list. Edit it to 14 days — the list updates. Delete it with inline Yes/No confirmation — it disappears. Refresh the page — the task is gone. Tasks tab fully testable without ever opening the Dashboard.

- [x] T011 [US1] Implement src/components/TaskRow.tsx — internal `mode` state (`'view' | 'editing' | 'confirming-delete'`); **view mode**: displays task name and `Every {intervalDays} days`, pencil icon button (`aria-label="Edit task"`) sets mode to editing, trash icon button (`aria-label="Delete task"`) sets mode to confirming-delete; **editing mode**: inline form with controlled name text input and intervalDays number input (pre-filled), validation error message when present, Save button (teal rounded-full pill) calls `onEdit` and returns to view on success, Cancel button returns to view; **confirming-delete mode**: text "Delete this task?" with Yes (teal) and No (gray) rounded-full pill buttons inline; receives `TaskRowProps` (task, onEdit, onRemove)
- [x] T012 [US1] Implement src/components/TasksTab.tsx — "Add task" teal rounded-full pill button aligned top-right; `addOpen` boolean state; when open renders inline add form below the button (name text input, intervalDays number input, validation error display, Save/Cancel buttons matching TaskRow edit form style); `form` state resets on close; renders list of `TaskRow` components for each task in props; renders empty state message "No tasks yet — add your first chore above" when `tasks.length === 0`; receives `TasksTabProps` (tasks, onAdd, onUpdate, onRemove)

---

## Phase 4: User Story 2 — View Dashboard & Mark Done (P2)

**Story goal**: User sees all tasks sorted by urgency with colour-coded rows showing next due date, days until due, status, and a Done button. Marking done recalculates next due immediately.

**Independent test criteria**: After adding tasks in the Tasks tab, open Dashboard. Verify rows are sorted overdue→pending→due-soon→ok. Verify correct background tints. Tap Done on an overdue task — its status immediately recalculates to OK or due-soon. Next due date reflects today + interval. Refresh — status remains correct.

- [x] T013 [US2] Implement src/components/DashboardRow.tsx — receives `DashboardRowProps` (task: DerivedTask, onMarkDone); applies `STATUS_STYLES[task.status].row` as row background class and `STATUS_STYLES[task.status].text` as text color; renders four columns in a `grid grid-cols-[1fr_auto_auto_auto_auto]` layout: task name, next due date formatted as `MM/dd/yy` using date-fns `format` (blank if status is `'pending'`), days-until string (e.g. `"in 3d"` / `"3d ago"` / blank if pending), status label `STATUS_STYLES[task.status].label`, Done button (teal-500 `rounded-full` pill, `aria-label="Mark done"`) that calls `onMarkDone(task.id)`
- [x] T014 [US2] Implement src/components/DashboardTab.tsx — derives each task in `tasks` prop using `deriveTask`; sorts result with `sortByUrgency`; renders list of `DashboardRow` for each derived task; renders empty state "No tasks yet — go to Tasks to add your first chore" when `tasks.length === 0`; receives `DashboardTabProps` (tasks: Task[], onMarkDone)

---

## Phase 5: User Story 3 — Data Persists Across Sessions (P3)

**Story goal**: All tasks and completion dates survive a full browser page refresh. localStorage is the durable store.

**Independent test criteria**: Add three tasks and mark one done. Refresh the page. All three tasks are present, the marked-done task shows the same lastCompletedDate and correct status, the deleted task (if any) is absent.

- [x] T015 [US3] Harden src/hooks/useChores.ts persistence — verify `useEffect` on mount reads from `'chore-manager-tasks'` with full try/catch (return `[]` and `console.warn('chore-manager: corrupted storage, resetting')` on error); verify second `useEffect` with `[tasks]` dependency writes `JSON.stringify(tasks)` back to `localStorage` on every state change; confirm no derived fields (`nextDueDate`, `daysUntilDue`, `status`) are ever included in what is written to storage

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Layout, accessibility, and constitution compliance sweep.

- [x] T016 [P] Apply layout polish in src/App.tsx — wrap tab content in a `bg-white rounded-2xl shadow-sm mx-2 mt-2` content surface; ensure the `BottomNav` sits on a white/gray-50 background with a `border-t border-gray-200` separator; verify overall page uses `bg-gray-50` full height
- [x] T017 [P] Final constitution compliance sweep across all components — confirm all interactive buttons use `rounded-full`; confirm no component reads/writes localStorage directly (only useChores); confirm no `any` TypeScript types; confirm all status colors come from `STATUS_STYLES` (no hardcoded Tailwind color classes in component JSX); fix any violations found

---

## Dependencies

```
Phase 1 (T001–T004)
    └── Phase 2 (T005–T010)
            ├── Phase 3 / US1 (T011–T012)   ← independently testable
            ├── Phase 4 / US2 (T013–T014)   ← independently testable (needs US1 for data)
            ├── Phase 5 / US3 (T015)         ← verifiable after US1+US2
            └── Final Phase (T016–T017)

T006 and T007 can run in parallel (different files, both only need T005 complete)
T016 and T017 can run in parallel (different files, no mutual dependency)
```

## Parallel Execution Examples

### Phase 2 parallel window (after T005)
```
Thread A: T006 — src/utils/dates.ts
Thread B: T007 — src/utils/statusStyles.ts
→ Both complete, then T008 (useChores) can begin
```

### Final phase parallel window
```
Thread A: T016 — layout polish in src/App.tsx
Thread B: T017 — accessibility + compliance sweep in all components
→ Both complete, implementation done
```

---

## Implementation Strategy

**MVP scope (deliver US1 first)**:
Complete Phases 1–2 + Phase 3 only (T001–T012). This delivers a fully working task manager with persistent add/edit/delete — independently demonstrable without the dashboard.

**Increment 2**: Add Phase 4 (T013–T014) — dashboard with status display and Mark Done.

**Increment 3**: Phase 5 verification (T015) + Polish (T016–T017) — hardened persistence and UI compliance.

---

## Summary

| Metric | Value |
|---|---|
| Total tasks | 17 |
| Setup tasks | 4 (T001–T004) |
| Foundational tasks | 6 (T005–T010) |
| US1 tasks | 2 (T011–T012) |
| US2 tasks | 2 (T013–T014) |
| US3 tasks | 1 (T015) |
| Polish tasks | 2 (T016–T017) |
| Parallelizable tasks | 4 (T006, T007, T016, T017) |
| Test tasks | 0 (not requested) |
