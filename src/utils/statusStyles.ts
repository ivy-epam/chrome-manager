import type { TaskStatus } from '../types/task';

interface StatusStyle {
  row: string;
  text: string;
  label: string;
}

export const STATUS_STYLES: Record<TaskStatus, StatusStyle> = {
  overdue: {
    row: 'bg-yellow-400',
    text: 'text-yellow-900',
    label: 'Overdue',
  },
  pending: {
    row: 'bg-gray-100',
    text: 'text-gray-400',
    label: 'Pending',
  },
  'due-soon': {
    row: 'bg-yellow-200',
    text: 'text-yellow-800',
    label: 'Due soon',
  },
  ok: {
    row: 'bg-yellow-50',
    text: 'text-yellow-700',
    label: 'OK',
  },
};
