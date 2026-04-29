import type { Task } from '../types/task';
import { deriveTask, sortByUrgency } from '../utils/dates';
import { DashboardRow } from './DashboardRow';

interface DashboardTabProps {
  tasks: Task[];
  onMarkDone: (id: string) => void;
}

export function DashboardTab({ tasks, onMarkDone }: DashboardTabProps) {
  const derived = sortByUrgency(tasks.map(deriveTask));

  return (
    <div>
      <div className="px-4 py-3 border-b border-gray-100">
        <h1 className="text-base font-semibold text-gray-800">Dashboard</h1>
      </div>
      {derived.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          No tasks yet. Go to Tasks to add some.
        </p>
      ) : (
        derived.map((task) => (
          <DashboardRow key={task.id} task={task} onMarkDone={onMarkDone} />
        ))
      )}
    </div>
  );
}
