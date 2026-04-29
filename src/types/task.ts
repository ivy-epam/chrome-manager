export interface Task {
  id: string;
  name: string;
  intervalDays: number;
  lastCompletedDate: string | null;
  createdAt: string;
}

export type TaskStatus = 'pending' | 'overdue' | 'due-soon' | 'ok';

export interface DerivedTask extends Task {
  nextDueDate: string | null;
  daysUntilDue: number | null;
  status: TaskStatus;
}

export interface TaskInput {
  name: string;
  intervalDays: number;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}
