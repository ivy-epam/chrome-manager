import { useState } from 'react';
import { useChores } from './hooks/useChores';
import { BottomNav } from './components/BottomNav';
import { TasksTab } from './components/TasksTab';
import { DashboardTab } from './components/DashboardTab';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks'>('dashboard');
  const { tasks, addTask, updateTask, deleteTask, markDone } = useChores();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto pb-16">
        <div className="bg-white rounded-2xl shadow-sm mx-2 mt-2">
          {activeTab === 'dashboard' ? (
            <DashboardTab tasks={tasks} onMarkDone={markDone} />
          ) : (
            <TasksTab
              tasks={tasks}
              onAdd={addTask}
              onUpdate={updateTask}
              onDelete={deleteTask}
            />
          )}
        </div>
      </div>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;
