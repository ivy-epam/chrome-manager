import { useState } from 'react';
import type { Task, TaskInput } from '../types/task';
import { TaskRow } from './TaskRow';

interface TasksTabProps {
  tasks: Task[];
  onAdd: (input: TaskInput) => { ok: boolean; error?: string };
  onUpdate: (id: string, input: TaskInput) => { ok: boolean; error?: string };
  onDelete: (id: string) => void;
}

export function TasksTab({ tasks, onAdd, onUpdate, onDelete }: TasksTabProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [intervalDays, setIntervalDays] = useState('');
  const [error, setError] = useState('');

  function handleAdd() {
    const result = onAdd({ name, intervalDays: Number(intervalDays) });
    if (!result.ok) {
      setError(result.error ?? 'Invalid input.');
      return;
    }
    setName('');
    setIntervalDays('');
    setError('');
    setAddOpen(false);
  }

  function handleCancelAdd() {
    setName('');
    setIntervalDays('');
    setError('');
    setAddOpen(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h1 className="text-base font-semibold text-gray-800">Tasks</h1>
        {!addOpen && (
          <button
            onClick={() => setAddOpen(true)}
            className="rounded-full bg-teal-500 text-white px-3 py-1 text-sm"
          >
            + Add task
          </button>
        )}
      </div>

      {addOpen && (
        <div className="flex flex-col gap-1 px-3 py-2 border-b border-gray-100">
          <div className="flex gap-2">
            <input
              className="flex-1 border border-gray-300 rounded-full px-3 py-1 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Task name"
              autoFocus
            />
            <input
              className="w-16 border border-gray-300 rounded-full px-3 py-1 text-sm"
              type="number"
              min={1}
              value={intervalDays}
              onChange={(e) => setIntervalDays(e.target.value)}
              placeholder="Days"
            />
            <button
              onClick={handleAdd}
              className="rounded-full bg-teal-500 text-white px-3 py-1 text-sm"
            >
              Save
            </button>
            <button
              onClick={handleCancelAdd}
              className="rounded-full bg-gray-200 text-gray-700 px-3 py-1 text-sm"
            >
              Cancel
            </button>
          </div>
          {error && <p className="text-red-500 text-xs px-2">{error}</p>}
        </div>
      )}

      {tasks.length === 0 && !addOpen ? (
        <p className="text-sm text-gray-400 text-center py-8">
          No tasks yet. Add one to get started.
        </p>
      ) : (
        tasks.map((task) => (
          <TaskRow key={task.id} task={task} onUpdate={onUpdate} onDelete={onDelete} />
        ))
      )}
    </div>
  );
}
