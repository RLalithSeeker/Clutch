/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useStore } from './hooks/useStore';
import { Task } from './types';
import { computePanic } from './utils';

import { TriageBoard } from './components/TriageBoard';
import { BrainDump } from './components/BrainDump';
import { TaskDetail } from './components/TaskDetail';
import { RescueMode } from './components/RescueMode';
import { PitchDeck } from './components/PitchDeck';
import { ProfileScreen } from './components/ProfileScreen';
import { Toast } from './components/Toast';

type ViewState = 
  | { type: 'pitch' }
  | { type: 'board' }
  | { type: 'intake' }
  | { type: 'detail'; taskId: string }
  | { type: 'rescue'; taskId: string }
  | { type: 'profile' };

export default function App() {
  const { state, addTask, updateTask, deleteTask } = useStore();
  const [view, setView] = useState<ViewState>({ type: 'pitch' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => setToastMessage(msg);

  // Tracker for tasks we've already rescued in this session
  const [rescuedIds] = useState<Set<string>>(() => new Set());

  // Auto-trigger Rescue Mode if panic >= 88 and we aren't already in it
  useEffect(() => {
    const checkRescue = () => {
      if (view.type === 'rescue' || view.type === 'pitch') return;
      const topTask = [...state.tasks]
        .filter(t => t.progress < 1) // Only unfinished tasks
        .filter(t => !rescuedIds.has(t.id)) // Skip if already rescued 
        .sort((a, b) => computePanic(b, state.profile.slipRate) - computePanic(a, state.profile.slipRate))[0];
      
      if (topTask && computePanic(topTask, state.profile.slipRate) >= 88) {
        rescuedIds.add(topTask.id);
        setView({ type: 'rescue', taskId: topTask.id });
      }
    };

    checkRescue();
    const tick = setInterval(checkRescue, 15000);
    return () => clearInterval(tick);
  }, [state.tasks, state.profile.slipRate, view.type, rescuedIds]);

  const activeTask = view.type === 'detail' || view.type === 'rescue' 
    ? state.tasks.find(t => t.id === view.taskId) 
    : undefined;

  return (
    <div className="w-full h-screen flex flex-col bg-bloom-bg font-sans relative overflow-hidden">
      {view.type === 'pitch' && (
        <PitchDeck onEnterApp={() => setView({ type: 'board' })} />
      )}

      {view.type === 'board' && (
        <TriageBoard 
          tasks={state.tasks.filter(t => t.progress < 1)} 
          profile={state.profile}
          onTaskClick={(task) => setView({ type: 'detail', taskId: task.id })}
          onNewTaskClick={() => setView({ type: 'intake' })}
          onFocusClick={() => {
            const topTask = [...state.tasks]
              .filter(t => t.progress < 1)
              .sort((a, b) => computePanic(b, state.profile.slipRate) - computePanic(a, state.profile.slipRate))[0];
            if (topTask) {
              setView({ type: 'rescue', taskId: topTask.id });
            } else {
              showToast("Your board is empty! There are no tasks to focus on.");
            }
          }}
          onHomeClick={() => setView({ type: 'pitch' })}
          onProfileClick={() => setView({ type: 'profile' })}
        />
      )}

      {view.type === 'profile' && (
        <ProfileScreen 
          slipRate={state.profile.slipRate}
          persona={state.profile.persona}
          onUpdatePersona={(persona) => updateProfile({ persona })}
          onBack={() => setView({ type: 'board' })}
        />
      )}

      {view.type === 'intake' && (
        <BrainDump 
          onCancel={() => setView({ type: 'board' })}
          onTasksAdded={(tasks) => {
            tasks.forEach(addTask);
            setView({ type: 'board' });
            showToast(`Successfully added ${tasks.length} task${tasks.length === 1 ? '' : 's'}.`);
          }}
          onShowToast={showToast}
        />
      )}

      {view.type === 'detail' && activeTask && (
        <TaskDetail 
          task={activeTask}
          profileSlipRate={state.profile.slipRate}
          onBack={() => setView({ type: 'board' })}
          onUpdate={(updates) => updateTask(activeTask.id, updates)}
          onDelete={() => {
            deleteTask(activeTask.id);
            setView({ type: 'board' });
            showToast("Task deleted.");
          }}
          onEnterRescue={() => {
            rescuedIds.add(activeTask.id);
            setView({ type: 'rescue', taskId: activeTask.id });
          }}
          onShowToast={showToast}
        />
      )}

      {view.type === 'rescue' && activeTask && (
        <RescueMode 
          task={activeTask}
          onExit={() => setView({ type: 'board' })}
          onMarkDone={() => {
            updateTask(activeTask.id, { progress: 1 });
            setView({ type: 'board' });
            showToast("Task completed! Great job.");
          }}
        />
      )}
      
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
