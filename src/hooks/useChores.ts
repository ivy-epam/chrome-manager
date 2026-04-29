import { useEffect, useState } from 'react';
import type { Task, TaskInput, ValidationResult } from '../types/task';
import { todayISO } from '../utils/dates';

const STORAGE_KEY = 'chore-manager-tasks';

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Task[];
  } catch {
    return [];
  }
}

export function useChores() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  function validateInput(input: TaskInput, excludeId?: string): ValidationResult {
    const trimmed = input.name.trim();
    if (!trimmed) return { ok: false, error: 'Name is required.' };
    if (input.intervalDays < 1 || !Number.isInteger(input.intervalDays)) {
      return { ok: false, error: 'Interval must be a whole number ≥ 1.' };
    }
    const duplicate = tasks.find(
      (t) =>
        t.name.toLowerCase() === trimmed.toLowerCase() && t.id !== excludeId
    );
    if (duplicate) return { ok: false, error: 'A task with that name already exists.' };
    return { ok: true };
  }

  function addTask(input: TaskInput): ValidationResult {
    const result = validateInput(input);
    if (!result.ok) return result;
    const task: Task = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      intervalDays: input.intervalDays,
      lastCompletedDate: null,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, task]);
    return { ok: true };
  }

  function updateTask(id: string, input: TaskInput): ValidationResult {
    const result = validateInput(input, id);
    if (!result.ok) return result;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, name: input.name.trim(), intervalDays: input.intervalDays }
          : t
      )
    );
    return { ok: true };
  }

  function deleteTask(id: string): void {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function markDone(id: string): void {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, lastCompletedDate: todayISO() } : t))
    );
  }

  return { tasks, addTask, updateTask, deleteTask, markDone };
}
