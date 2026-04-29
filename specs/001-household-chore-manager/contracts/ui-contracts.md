# UI Contracts: Household Chore Manager

**Phase 1 output** — Internal interface contracts between the data layer,
hook API, and UI components. This app has no external API; contracts describe
the boundaries between modules.

---

## Contract 1: useChores Hook API

The single interface to `localStorage`. All components consume only these
functions and the returned state.

```typescript
// src/hooks/useChores.ts — public surface

interface UseChoresReturn {
  tasks: Task[];                              // raw stored tasks (never derived fields)
  add: (input: TaskInput) => ValidationResult;
  update: (id: string, input: Partial<TaskInput>) => ValidationResult;
  remove: (id: string) => void;
  markDone: (id: string) => void;
}

interface TaskInput {
  name: string;          // will be trimmed before storage
  intervalDays: number;  // must be integer >= 1
}

interface ValidationResult {
  ok: boolean;
  error?: string;        // human-readable message, present when ok === false
}
```

### Behaviour contracts

| Operation | Pre-condition | Post-condition | On failure |
|---|---|---|---|
| `add(input)` | `name` non-empty (trimmed), `intervalDays` ≥ 1, name unique (case-insensitive) | New Task appended to array; `id` = UUID v4, `createdAt` = today ISO, `lastCompletedDate` = null | Returns `{ ok: false, error: string }`, array unchanged |
| `update(id, input)` | Task with `id` exists; if `name` provided: non-empty, unique (excluding self) | Task fields updated; other fields unchanged | Returns `{ ok: false, error: string }`, array unchanged |
| `remove(id)` | Task with `id` exists | Task removed from array | No-op if id not found |
| `markDone(id)` | Task with `id` exists | `lastCompletedDate` = today ISO string | No-op if id not found |

---

## Contract 2: dates Utility API

Pure functions with no side effects. All inputs/outputs are plain values.

```typescript
// src/utils/dates.ts — public surface

/** Returns 'YYYY-MM-DD' string for nextDueDate, or null if task is Pending */
function computeNextDue(lastCompletedDate: string | null, intervalDays: number): string | null

/** Returns calendar-day difference (today - nextDueDate); negative = overdue. Null if Pending */
function getDaysUntil(nextDueDate: string | null): number | null

/** Returns the TaskStatus based on the status derivation rules */
function getStatus(lastCompletedDate: string | null, daysUntilDue: number | null): TaskStatus

/** Applies all three above to a Task, returning a DerivedTask */
function deriveTask(task: Task): DerivedTask

/** Sorts an array of DerivedTask in dashboard order: overdue → pending → due-soon → ok */
function sortByUrgency(tasks: DerivedTask[]): DerivedTask[]
```

---

## Contract 3: Component Props

UI contracts for the two tab views and their child components.

### TasksTab

```typescript
// Receives hook return value directly; manages its own expand/edit/delete state
interface TasksTabProps {
  tasks: Task[];
  onAdd: (input: TaskInput) => ValidationResult;
  onUpdate: (id: string, input: Partial<TaskInput>) => ValidationResult;
  onRemove: (id: string) => void;
}
```

### DashboardTab

```typescript
// Derives display data internally using deriveTask + sortByUrgency
interface DashboardTabProps {
  tasks: Task[];
  onMarkDone: (id: string) => void;
}
```

### TaskRow (Tasks tab)

```typescript
interface TaskRowProps {
  task: Task;
  onEdit: (id: string, input: Partial<TaskInput>) => ValidationResult;
  onRemove: (id: string) => void;
}
// Internal state: 'view' | 'editing' | 'confirming-delete'
```

### DashboardRow

```typescript
interface DashboardRowProps {
  task: DerivedTask;
  onMarkDone: (id: string) => void;
}
// Renders background tint, status label, next-due date, days-until, Done button
```

---

## Contract 4: Status ↔ Tailwind Class Mapping

Single source of truth for status-to-class lookup. Defined once and imported
by `DashboardRow`.

```typescript
// src/utils/statusStyles.ts
export const STATUS_STYLES: Record<TaskStatus, { row: string; text: string; label: string }> = {
  overdue:  { row: 'bg-yellow-400', text: 'text-yellow-900', label: 'Overdue'   },
  pending:  { row: 'bg-gray-100',   text: 'text-gray-400',   label: 'Pending'   },
  'due-soon': { row: 'bg-yellow-200', text: 'text-yellow-800', label: 'Due soon' },
  ok:       { row: 'bg-yellow-50',  text: 'text-yellow-700', label: 'OK'        },
};
```
