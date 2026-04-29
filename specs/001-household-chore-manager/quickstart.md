# Quickstart: Household Chore Manager

## Prerequisites

- Node.js 18 or later
- npm 9 or later

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build for production

```bash
npm run build
# Output is in dist/
```

Preview the production build locally:

```bash
npm run preview
```

## Run tests

```bash
npm test
```

## Project structure

```
src/
├── types/
│   └── task.ts              # Task, DerivedTask, TaskStatus, TaskInput types
├── utils/
│   ├── dates.ts             # computeNextDue, getDaysUntil, getStatus, deriveTask, sortByUrgency
│   └── statusStyles.ts      # STATUS_STYLES lookup table
├── hooks/
│   └── useChores.ts         # Single localStorage interface (add, update, remove, markDone)
├── components/
│   ├── TasksTab.tsx          # Tasks tab: list + inline add/edit form
│   ├── TaskRow.tsx           # Single row in Tasks tab (view / edit / confirm-delete states)
│   ├── DashboardTab.tsx      # Dashboard tab: derived + sorted task rows
│   ├── DashboardRow.tsx      # Single row in Dashboard (status tint, Done button)
│   └── BottomNav.tsx         # Fixed bottom tab bar (Dashboard | Tasks)
└── App.tsx                  # Tab routing, mounts useChores, passes props down
```

## Architecture notes

- **No backend.** All data lives in `localStorage` under the key `chore-manager-tasks`.
- **Derived values** (`nextDueDate`, `daysUntilDue`, `status`) are computed at
  render time. They are never written to storage.
- **Only `useChores`** reads or writes `localStorage`. No component accesses
  storage directly.
- **All business logic** (date arithmetic, status rules, sort order) lives in
  `src/utils/`. Components are purely presentational.

## Data persistence

Data survives page refresh automatically. To reset all data, run this in the
browser console:

```javascript
localStorage.removeItem('chore-manager-tasks');
location.reload();
```
