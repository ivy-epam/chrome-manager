# Research: Household Chore Manager

**Phase 0 output** — All NEEDS CLARIFICATION items resolved before design begins.

---

## 1. Testing Framework

**Decision**: Vitest + @testing-library/react  
**Rationale**: Vitest is the canonical test runner for Vite projects. It shares
the same config, transforms, and module resolution as Vite, so no separate
Jest config is needed. @testing-library/react is the standard for testing React
components in a user-centric way.  
**Alternatives considered**:  
- Jest: works but requires separate config and babel transform for ESM — unnecessary friction in a Vite project.  
- Playwright (E2E only): valuable for acceptance tests but overkill as the sole
  testing tool for a small SPA with pure utility functions.

---

## 2. UUID Generation

**Decision**: `crypto.randomUUID()` (native browser API)  
**Rationale**: All target browsers (Chrome 92+, Firefox 95+, Edge 92+,
Safari 15.4+) support `crypto.randomUUID()`. No library dependency needed.
Generates a cryptographically random RFC 4122 UUID v4.  
**Alternatives considered**:  
- `uuid` npm package: adds ~3KB to bundle for a function natively available.  
- `nanoid`: smaller but non-standard ID format; UUID format is preferable for
  localStorage keys that may outlive the app.

---

## 3. Date Library Usage (date-fns)

**Decision**: Use `date-fns` v3 with the following functions:

| Function | Purpose |
|---|---|
| `addDays(date, n)` | Compute `nextDueDate = lastCompletedDate + intervalDays` |
| `differenceInCalendarDays(dateA, dateB)` | Compute `daysUntilDue` (negative = overdue) |
| `format(date, 'MM/dd/yy')` | Render next due date in FR-005 format |
| `parseISO(isoString)` | Parse stored ISO date strings to Date objects |
| `startOfDay(date)` | Normalise "today" to midnight for consistent day calculations |

**Rationale**: date-fns is tree-shakeable (only imported functions bundled),
has excellent TypeScript types, and is mandated by the constitution.  
**Alternatives considered**: Native `Date` arithmetic — error-prone with DST
and timezone edge cases; date-fns is safer for "calendar day" comparisons.

---

## 4. Tailwind CSS Setup (Vite)

**Decision**: Tailwind CSS v3 via PostCSS plugin in Vite  
**Rationale**: Standard approach for Tailwind + Vite. Uses `tailwind.config.js`
with a content glob pointing at `./src/**/*.{ts,tsx}` to enable PurgeCSS.  
**Configuration notes**:
- `fontFamily.sans` extended to system font stack:
  `['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif']`
- No custom color tokens needed; all status colors use Tailwind default palette
  (yellow-50/200/400/900, gray-100/400, teal-500).  
**Alternatives considered**: Tailwind v4 (alpha) — too unstable for production use.

---

## 5. localStorage Serialization

**Decision**: `JSON.stringify` / `JSON.parse` with a typed wrapper in `useChores`  
**Rationale**: The Task type is a flat object with only string/number/null fields.
No circular references, no Date objects (ISO strings are used). No special
serialization library is needed.  
**Key**: `'chore-manager-tasks'` (namespaced to avoid collisions with other apps
on the same origin).  
**Error handling**: If `JSON.parse` throws (corrupted data), fall back to empty
array and log a console warning. Do not crash the app.  
**Alternatives considered**: `localforage`: async, IndexedDB-backed — overkill
for a simple array of <100 objects; introduces async complexity throughout the hook.

---

## 6. Sort Order Conflict Resolution

**Finding**: A discrepancy exists between two spec artifacts:

| Artifact | Sort order |
|---|---|
| FR-006 (user-edited) | Overdue → **Pending** → Due soon → OK |
| SC-005 (not updated) | Overdue → Due soon → OK → **Pending** |
| US2 scenario 1 (user-edited) | Overdue → **Pending** → Due soon → OK |

**Decision**: Honour FR-006 and US2 scenario 1 (both user-edited):
`Overdue → Pending → Due soon → OK`  
**Rationale**: Pending tasks have never been done, so their urgency level is
unknown — surfacing them above "Due soon" ensures they are not forgotten. SC-005
uses generic "severity order" language and was not updated; it is superseded by
the more specific FR-006.  
**Action**: SC-005 should be updated during spec review to read
"Overdue → Pending → Due soon → OK" for consistency.

---

## 7. Duplicate Task Name Handling

**Finding**: The user-edited edge case reads: "What happens if two tasks have
the same name? → Reject and show a duplication error."  
**Decision**: Case-insensitive duplicate check on the trimmed task name, performed
in `useChores` before add or edit. Return a validation error string to the form.  
**Rationale**: Duplicate names cause user confusion in a flat list with no other
visual differentiator. Client-side check is sufficient (no server needed).

---

## 8. "Today" Normalisation

**Decision**: Use `startOfDay(new Date())` from date-fns everywhere "today" is
referenced — in `computeNextDue`, `getDaysUntil`, and `markDone`.  
**Rationale**: Using raw `new Date()` for day comparisons leads to off-by-one
errors when the user marks a task done at 11:59 PM vs the stored ISO date string
(which has no time component). `startOfDay` ensures all calculations operate
on midnight-normalised dates.

---

## All NEEDS CLARIFICATION Items: Resolved ✅
