import { useState, useEffect } from 'react';
import { State, Task, Profile } from '../types';

const PROFILE_KEY = 'clutch_profile_v1';

const getInitialProfile = (): Profile => {
  const stored = localStorage.getItem(PROFILE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch(e) {}
  }
  return { slipRate: 0.3 };
};

export function useStore() {
  const [state, setState] = useState<State>({ tasks: [], profile: getInitialProfile() });

  // Auto-save profile on change
  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
  }, [state.profile]);

  // Fetch tasks on mount
  useEffect(() => {
    fetch('/api/tasks')
      .then(res => res.json())
      .then(tasks => {
        setState(s => ({ ...s, tasks }));
        window.dispatchEvent(new CustomEvent('clutch_tasks_updated', { detail: tasks }));
      })
      .catch(console.error);
  }, []);

  const addTask = async (task: Task) => {
    setState(s => {
      const newTasks = [...s.tasks, task];
      window.dispatchEvent(new CustomEvent('clutch_tasks_updated', { detail: newTasks }));
      return { ...s, tasks: newTasks };
    });
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    }).catch(console.error);
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    setState(s => {
      const newTasks = s.tasks.map(t => t.id === id ? { ...t, ...updates } : t);
      window.dispatchEvent(new CustomEvent('clutch_tasks_updated', { detail: newTasks }));
      return { ...s, tasks: newTasks };
    });
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch(console.error);
  };

  const deleteTask = async (id: string) => {
    setState(s => {
      const newTasks = s.tasks.filter(t => t.id !== id);
      window.dispatchEvent(new CustomEvent('clutch_tasks_updated', { detail: newTasks }));
      return { ...s, tasks: newTasks };
    });
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' }).catch(console.error);
  };

  const updateProfile = (updates: Partial<State['profile']>) => {
    setState(s => {
      const newProfile = { ...s.profile, ...updates };
      window.dispatchEvent(new CustomEvent('clutch_profile_updated', { detail: newProfile }));
      return { ...s, profile: newProfile };
    });
  };

  return { state, addTask, updateTask, deleteTask, updateProfile };
}
