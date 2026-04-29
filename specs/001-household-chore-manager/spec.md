# Feature Specification: Household Chore Manager

**Feature Branch**: `001-household-chore-manager`
**Created**: 2026-04-29
**Status**: Draft
**Input**: User description: "Household Chore Management Web App — single-page React app that tracks household chores, no backend, no login, data lives in localStorage."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Manage Task Definitions (Priority: P1)

A household member opens the app and navigates to the **Tasks tab**. They add a new chore by entering a name and how often it should be done (in days). The new task immediately appears in the task list. They can later edit the interval or delete a task they no longer need.

**Why this priority**: Without the ability to define tasks, the app has no data to work with. This story delivers the foundational MVP: a persisted list of chores.

**Independent Test**: Can be fully tested by opening the Tasks tab, adding a task, verifying it appears in the list, editing its interval, and deleting it — without needing the Dashboard tab at all.

**Acceptance Scenarios**:

1. **Given** the Tasks tab is open and no tasks exist, **When** the user taps "Add task", **Then** an inline form slides open with a "Task name" field and an "Every N days" field.
2. **Given** the inline form is open, **When** the user enters a name and interval and submits, **Then** the form closes and the new task appears as a row in the list with name and interval displayed.
3. **Given** a task row exists, **When** the user taps the Edit icon, **Then** an inline form pre-filled with the current name and interval slides open in that row.
4. **Given** the edit form is open, **When** the user changes the interval and saves, **Then** the row updates immediately with the new interval value.
5. **Given** a task row exists, **When** the user taps the Delete icon, **Then** an inline confirmation ("Delete this task? Yes / No") appears within that row.
6. **Given** the inline delete confirmation is shown, **When** the user confirms, **Then** the task is removed from the list and no longer exists in storage.
7. **Given** the inline delete confirmation is shown, **When** the user cancels, **Then** the row returns to its normal state and no data changes.

---

### User Story 2 — View Dashboard and Mark Tasks Done (Priority: P2)

A household member opens the **Dashboard tab** to see the current status of all chores. Chores are ordered by the severity of dues with the most critical overdue on the top. Each chore shows when it is next due, how many days away that is, and a colour-coded status. They mark a completed chore as done, and the next due date recalculates immediately.

**Why this priority**: The dashboard is the primary daily-use view — it is how the app delivers value beyond a simple to-do list. Marking done closes the loop on the chore cycle.

**Independent Test**: Can be fully tested by pre-seeding tasks via the Tasks tab (Story 1), then opening the Dashboard and verifying status display, sort order, and the Mark Done action.

**Acceptance Scenarios**:

1. **Given** the Dashboard tab is open, **When** tasks have varying statuses, **Then** rows are sorted: Overdue first, then Pending, then Due soon, then OK.
2. **Given** a task whose `lastCompletedDate` is null, **When** it appears in the dashboard, **Then** the "Next due" and "In" columns are blank and the row has a grey (`gray-100`) background with grey (`gray-400`) text showing status "Pending".
3. **Given** a task is overdue (today is past `nextDueDate`), **When** it appears in the dashboard, **Then** the row background is `yellow-400`, text is `yellow-900`, and status reads "Overdue".
4. **Given** a task is due within 2 days (0 ≤ daysUntilDue ≤ 2), **When** it appears in the dashboard, **Then** the row background is `yellow-200`, text is `yellow-800`, and status reads "Due soon".
5. **Given** a task is more than 2 days away, **When** it appears in the dashboard, **Then** the row background is `yellow-50`, text is `yellow-700`, and status reads "OK".
6. **Given** any task row in the dashboard, **When** the user taps the "Done" button, **Then** `lastCompletedDate` is set to today, `nextDueDate` is recalculated as today + intervalDays, and the row status and position update immediately.
7. **Given** a task was overdue and is now marked done, **When** the next due date is computed, **Then** `nextDueDate = today + intervalDays` (overdue cycles are forgiven, not accumulated).

---

### User Story 3 — Data Persists Across Sessions (Priority: P3)

A household member closes the browser tab or refreshes the page. When they return, all tasks and their last-completed dates are exactly as they left them.

**Why this priority**: Without persistence, the app has no value beyond a single session. This story ensures the data layer is reliable.

**Independent Test**: Can be fully tested by adding tasks and marking some done, then refreshing the page and verifying all data is unchanged.

**Acceptance Scenarios**:

1. **Given** tasks have been added, **When** the page is refreshed, **Then** all tasks appear in both tabs with the same names, intervals, and last-completed dates.
2. **Given** a task was marked done before refresh, **When** the page is refreshed, **Then** the computed next due date and status are identical to what was shown before refresh.
3. **Given** a task was deleted before refresh, **When** the page is refreshed, **Then** the deleted task does not reappear.

---

### Edge Cases

- What happens when the user submits the add/edit form with an empty task name ? → Form MUST show a validation error and not save.
- What happens when the user enters 0 or a negative number or non-integer numbers as the interval? → Form MUST reject values less than 1 and show a validation error.
- What happens if localStorage is cleared externally? → The app MUST render an empty state gracefully with a prompt to add the first task.
- What happens if two tasks have the same name? → Reject and show a duplication error.
- What happens when a task has never been marked done (Pending) and the user taps Done? → Treated identically: `lastCompletedDate = today`, `nextDueDate = today + intervalDays`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to add a task by providing a name (non-empty string) and an interval in days (integer ≥ 1).
- **FR-002**: Users MUST be able to edit the name and interval of any existing task; the dashboard MUST reflect the updated interval immediately.
- **FR-003**: Users MUST be able to delete a task; deletion MUST require inline confirmation before the task is removed.
- **FR-004**: The Tasks tab MUST display all defined tasks as a compact list showing task name, interval, and edit/delete controls per row.
- **FR-005**: The Dashboard tab MUST display all tasks showing: task name, next due date in the format of MM/DD/YY (blank if Pending), days until due (blank if Pending), status label, and a "Done" button.
- **FR-006**: The Dashboard MUST sort rows in this order: Overdue → Pending → Due soon → OK.
- **FR-007**: Tapping "Done" on any task MUST set `lastCompletedDate = today` and recalculate `nextDueDate = today + intervalDays`.
- **FR-008**: The status of each task MUST be derived at render time using these rules: `lastCompletedDate === null` → Pending; `daysUntilDue < 0` → Overdue; `daysUntilDue <= 2` → Due soon; `daysUntilDue > 2` → OK.
- **FR-009**: All task data MUST be persisted in browser `localStorage` and MUST survive page refresh.
- **FR-010**: The app MUST show an empty state when no tasks have been defined.
- **FR-011**: Navigation MUST use a fixed bottom tab bar with two tabs: "Dashboard" (left) and "Tasks" (right).

### Key Entities

- **Task**: The core entity representing a single recurring chore. Stored fields: `id` (UUID), `name` (string), `intervalDays` (integer ≥ 1), `lastCompletedDate` (ISO date string or null), `createdAt` (ISO date string). Derived at runtime: `nextDueDate`, `daysUntilDue`, `status`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can add a new chore task in under 30 seconds from opening the Tasks tab.
- **SC-002**: The Dashboard reflects the correct status and next due date for all tasks immediately upon opening, with no manual refresh required.
- **SC-003**: Marking a task done takes a single tap and the status updates without any page reload.
- **SC-004**: All tasks and their completion dates are present and unchanged after a full browser page refresh.
- **SC-005**: Tasks in the Dashboard are always presented in severity order (Overdue → Due soon → OK → Pending) without any user action.
- **SC-006**: A task that has never been marked done is clearly distinguishable from tasks with known due dates (Pending state with no date columns populated).

## Assumptions

- The app serves a single shared household — no per-user accounts or task assignment to individuals is required.
- "Today" is determined by the client device's local date (no server-side clock).
- Interval days is a simple integer (e.g., every 7 days); calendar-based recurrence (e.g., "every Monday") is out of scope.
- Only the most recent completion date is stored; a full completion history log is out of scope.
- No push or email reminders are required; in-app status display is the only reminder mechanism.
- The app targets modern evergreen browsers (Chrome, Firefox, Edge, Safari); IE11 support is out of scope.
- No data export or import feature is required for v1.
