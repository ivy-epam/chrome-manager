import type { DerivedTask } from '../types/task';
import { STATUS_STYLES } from '../utils/statusStyles';
import { formatNextDue, formatDaysUntil } from '../utils/dates';

interface DashboardRowProps {
  task: DerivedTask;
  onMarkDone: (id: string) => void;
}

export function DashboardRow({ task, onMarkDone }: DashboardRowProps) {
  const style = STATUS_STYLES[task.status];

  return (
    <div className={`grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 px-3 py-2 border-b border-gray-100 ${style.row}`}>
      <span className="text-sm font-medium text-gray-800 truncate">{task.name}</span>
      <span className={`text-xs ${style.text} whitespace-nowrap`}>
        {task.nextDueDate ? formatNextDue(task.nextDueDate) : '—'}
      </span>
      <span className={`text-xs ${style.text} whitespace-nowrap w-14 text-right`}>
        {task.daysUntilDue !== null ? formatDaysUntil(task.daysUntilDue) : ''}
      </span>
      <button
        onClick={() => onMarkDone(task.id)}
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${style.text} bg-white/60 border border-current whitespace-nowrap`}
      >
        Done
      </button>
    </div>
  );
}
