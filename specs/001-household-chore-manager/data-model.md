# Data Model: Household Chore Manager

**Phase 1 output** — Entities, fields, validation rules, and state transitions.

---

## Core Entity: Task

The `Task` type is the single stored entity. All other values are derived at runtime.

### Stored Fields

| Field | TypeScript Type | Constraints | Notes |
|---|---|---|---|
| `id` | `string` | Non-empty; UUID v4 | Generated via `crypto.randomUUID()` at creation |
| `name` | `string` | Non-empty after trim; case-insensitive unique across all tasks | User-supplied chore name |
| `intervalDays` | `number` | Integer ≥ 1 | How often the task recurs, in days |
| `lastCompletedDate` | `string \| null` | ISO 8601 date string (`YYYY-MM-DD`) or `null` | `null` = task has never been marked done |
| `createdAt` | `string` | ISO 8601 date string | Set at creation, never mutated |

### TypeScript Interface

```typescript
// src/types/task.ts

export interface Task {
  id: string;
  name: string;
  intervalDays: number;
  lastCompletedDate: string | null;
  createdAt: string;
}

export type TaskStatus = 'pending' | 'overdue' | 'due-soon' | 'ok';

export interface DerivedTask extends Task {
  nextDueDate: string | null;   // null when status is 'pending'
  daysUntilDue: number | null;  // null when status is 'pending'
  status: TaskStatus;
}
```

---

## Derived Fields

Computed at render time in `src/utils/dates.ts`. Never stored in `localStorage`.

| Derived Field | Type | Rule |
|---|---|---|
| `nextDueDate` | `string \| null` | `null` if `lastCompletedDate === null`; otherwise `format(addDays(parseISO(lastCompletedDate), intervalDays), 'yyyy-MM-dd')` |
| `daysUntilDue` | `number \| null` | `null` if `lastCompletedDate === null`; otherwise `differenceInCalendarDays(parseISO(nextDueDate), startOfDay(new Date()))` |
| `status` | `TaskStatus` | See Status Rules below |

---

## Status Derivation Rules

```
if lastCompletedDate === null  →  status = 'pending'
else if daysUntilDue < 0       →  status = 'overdue'
else if daysUntilDue <= 2      →  status = 'due-soon'
else                           →  status = 'ok'
```

### Dashboard Sort Priority

```
1. 'overdue'   (most urgent — past due)
2. 'pending'   (unknown history — must be addressed)
3. 'due-soon'  (upcoming — 0–2 days)
4. 'ok'        (on track — 3+ days away)
```

---

## Validation Rules

Applied in the `useChores` hook before any write operation.

| Field | Rule | Error message |
|---|---|---|
| `name` | Must not be empty after `trim()` | "Task name is required." |
| `name` | Must be unique (case-insensitive) across existing tasks (excluding self on edit) | "A task with this name already exists." |
| `intervalDays` | Must be an integer ≥ 1 | "Interval must be a whole number of 1 or more days." |

---

## State Transitions

```
[Not exists]
     │
     │  add(name, intervalDays)
     ▼
[Task: lastCompletedDate = null]  ← status: 'pending'
     │
     │  markDone(id)
     ▼
[Task: lastCompletedDate = today]  ← status recalculated
     │
     │  markDone(id) again (any future date)
     ▼
[Task: lastCompletedDate updated]  ← nextDueDate = today + intervalDays
     │
     │  update(id, { name?, intervalDays? })
     ▼
[Task: name/intervalDays updated]  ← nextDueDate recalculates from stored lastCompletedDate
     │
     │  remove(id)
     ▼
[Not exists]
```

---

## localStorage Schema

**Key**: `'chore-manager-tasks'`  
**Value**: JSON-serialised `Task[]`

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Vacuum living room",
    "intervalDays": 7,
    "lastCompletedDate": "2026-04-22",
    "createdAt": "2026-01-01"
  },
  {
    "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "name": "Clean bathroom",
    "intervalDays": 14,
    "lastCompletedDate": null,
    "createdAt": "2026-04-29"
  }
]
```

**Corruption handling**: If `JSON.parse` throws, the hook returns an empty array
and logs a `console.warn`. The app renders the empty state. No data is overwritten
until the user adds a task.
