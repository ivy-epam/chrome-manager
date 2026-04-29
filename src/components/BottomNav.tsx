interface BottomNavProps {
  activeTab: 'dashboard' | 'tasks';
  onTabChange: (tab: 'dashboard' | 'tasks') => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 flex border-t border-gray-200 bg-white">
      {(['dashboard', 'tasks'] as const).map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`flex-1 py-3 text-sm font-medium rounded-none ${
              isActive
                ? 'text-teal-500 border-t-2 border-teal-500 -mt-px'
                : 'text-gray-500'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        );
      })}
    </nav>
  );
}
