import { useState } from 'react';
import type { Task, TaskInput } from '../types/task';

interface TaskRowProps {
  task: Task;
  onUpdate: (id: string, input: TaskInput) => { ok: boolean; error?: string };
  onDelete: (id: string) => void;
}

export function TaskRow({ task, onUpdate, onDelete }: TaskRowProps) {
  const [mode, setMode] = useState<'view' | 'editing' | 'confirming'>('view');
  const [name, setName] = useState(task.name);
  const [intervalDays, setIntervalDays] = useState(String(task.intervalDays));
  const [error, setError] = useState('');

  function handleEdit() {
    setName(task.name);
    setIntervalDays(String(task.intervalDays));
    setError('');
    setMode('editing');
  }

  function handleSave() {
    const result = onUpdate(task.id, { name, intervalDays: Number(intervalDays) });
    if (!result.ok) {
      setError(result.error ?? 'Invalid input.');
      return;
    }
    setMode('view');
  }

  function handleCancel() {
    setMode('view');
    setError('');
  }

  function handleDeleteConfirm() {
    onDelete(task.id);
  }

  if (mode === 'editing') {
    return (
      <div className="flex flex-col gap-1 px-3 py-2 border-b border-gray-100">
        <div className="flex gap-2">
          <input
            className="flex-1 border border-gray-300 rounded-full px-3 py-1 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Task name"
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
            onClick={handleSave}
            className="rounded-full bg-teal-500 text-white px-3 py-1 text-sm"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="rounded-full bg-gray-200 text-gray-700 px-3 py-1 text-sm"
          >
            Cancel
          </button>
        </div>
        {error && <p className="text-red-500 text-xs px-2">{error}</p>}
      </div>
    );
  }

  if (mode === 'confirming') {
    return (
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
        <span className="text-sm text-gray-700">Delete &ldquo;{task.name}&rdquo;?</span>
        <div className="flex gap-2">
          <button
            onClick={handleDeleteConfirm}
            className="rounded-full bg-red-500 text-white px-3 py-1 text-sm"
          >
            Yes
          </button>
          <button
            onClick={handleCancel}
            className="rounded-full bg-gray-200 text-gray-700 px-3 py-1 text-sm"
          >
            No
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-gray-800 truncate block">{task.name}</span>
        <span className="text-xs text-gray-400">Every {task.intervalDays} day{task.intervalDays !== 1 ? 's' : ''}</span>
      </div>
      <div className="flex gap-1 ml-2">
        <button
          onClick={handleEdit}
          aria-label="Edit task"
          className="rounded-full p-1.5 text-gray-400 hover:text-teal-500 hover:bg-gray-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>
        <button
          onClick={() => setMode('confirming')}
          aria-label="Delete task"
          className="rounded-full p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
