import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import type { DerivedTask, Task, TaskStatus } from '../types/task';

export function computeNextDue(
  lastCompletedDate: string | null,
  intervalDays: number
): string | null {
  if (lastCompletedDate === null) return null;
  return format(addDays(parseISO(lastCompletedDate), intervalDays), 'yyyy-MM-dd');
}

export function getDaysUntil(nextDueDate: string | null): number | null {
  if (nextDueDate === null) return null;
  return differenceInCalendarDays(parseISO(nextDueDate), startOfDay(new Date()));
}

export function getStatus(
  lastCompletedDate: string | null,
  daysUntilDue: number | null
): TaskStatus {
  if (lastCompletedDate === null) return 'pending';
  if (daysUntilDue === null) return 'pending';
  if (daysUntilDue < 0) return 'overdue';
  if (daysUntilDue <= 2) return 'due-soon';
  return 'ok';
}

export function deriveTask(task: Task): DerivedTask {
  const nextDueDate = computeNextDue(task.lastCompletedDate, task.intervalDays);
  const daysUntilDue = getDaysUntil(nextDueDate);
  const status = getStatus(task.lastCompletedDate, daysUntilDue);
  return { ...task, nextDueDate, daysUntilDue, status };
}

const STATUS_ORDER: Record<TaskStatus, number> = {
  overdue: 0,
  pending: 1,
  'due-soon': 2,
  ok: 3,
};

export function sortByUrgency(tasks: DerivedTask[]): DerivedTask[] {
  return [...tasks].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
}

export function formatNextDue(nextDueDate: string): string {
  return format(parseISO(nextDueDate), 'MM/dd/yy');
}

export function formatDaysUntil(daysUntilDue: number): string {
  if (daysUntilDue === 0) return 'today';
  if (daysUntilDue > 0) return `in ${daysUntilDue}d`;
  return `${Math.abs(daysUntilDue)}d ago`;
}

export function todayISO(): string {
  return format(startOfDay(new Date()), 'yyyy-MM-dd');
}
