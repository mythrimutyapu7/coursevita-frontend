import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTask } from '../../contexts/TaskContext';
import TaskSubmissionForm from './TaskSubmissionForm';
import UserTaskList from './UserTaskList';
import UserStats from './UserStats';
import { Plus, List, BarChart3 } from 'lucide-react';

const UserDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'submit' | 'tasks' | 'stats'>('submit');
  const { user } = useAuth();
  const userTasks = useTask().getUserTasks(user?.id || '');

  const tabs = [
    { id: 'submit' as const, label: 'Submit Task', icon: Plus },
    { id: 'tasks' as const, label: 'My Tasks', icon: List },
    { id: 'stats' as const, label: 'Statistics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 py-10 px-4 sm:px-6 lg:px-8">
      {/* Welcome Header */}
      <div className="max-w-7xl mx-auto text-center mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 drop-shadow-md">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-700 mt-3 text-lg">
          Submit tasks, track progress, and earn rewards for your contributions 🚀
        </p>
      </div>

      {/* Dashboard Card */}
      <div className="max-w-7xl mx-auto bg-white/70 backdrop-blur-md shadow-2xl rounded-2xl border border-white/30 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200 bg-white/60 backdrop-blur-sm">
          <nav className="flex justify-center space-x-6 sm:space-x-10 px-6 py-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 
                    ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'text-gray-600 hover:bg-gray-200/60 hover:text-gray-900'
                    }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'tasks' && userTasks.length > 0 && (
                    <span className="bg-white text-blue-600 text-xs px-2 py-0.5 rounded-full">
                      {userTasks.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-10">
          {activeTab === 'submit' && <TaskSubmissionForm />}
          {activeTab === 'tasks' && <UserTaskList />}
          {activeTab === 'stats' && <UserStats />}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
