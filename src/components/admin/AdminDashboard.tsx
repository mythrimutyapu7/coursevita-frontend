import React, { useState, useEffect } from 'react';
import { useTask } from '../../contexts/TaskContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import TaskCard from '../common/TaskCard';
import AdminStats from './AdminStats';
import { ClipboardList, BarChart3, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'stats'>('pending');
  const { getPendingTasks, reviewTask, getTaskStats } = useTask();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [pendingTasks, setPendingTasks] = useState(getPendingTasks());

  useEffect(() => {
    setPendingTasks(getPendingTasks());
  }, []);

  useEffect(() => {
    const handleTaskUpdate = () => {
      setPendingTasks(getPendingTasks());
    };

    window.addEventListener('storage', handleTaskUpdate);
    const handleTaskReviewed = () => {
      setPendingTasks(getPendingTasks());
    };

    window.addEventListener('taskReviewed', handleTaskReviewed as EventListener);

    return () => {
      window.removeEventListener('storage', handleTaskUpdate);
      window.removeEventListener('taskReviewed', handleTaskReviewed as EventListener);
    };
  }, [getPendingTasks]);

  const handleTaskReview = async (taskId: string, status: 'approved' | 'rejected', task: any) => {
    if (!user) return;

    try {
      reviewTask(taskId, status, user.id);
      setPendingTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Review Failed',
        message: 'Failed to update task status. Please try again.'
      });
    }
  };

  const stats = getTaskStats();

  const tabs = [
    { id: 'pending' as const, label: 'Pending Review', icon: ClipboardList, count: pendingTasks.length },
    { id: 'stats' as const, label: 'Statistics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-purple-100 py-10 px-6 md:px-12 lg:px-24">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-700 mt-2">Review submitted tasks and manage the system</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {[{
          label: 'Total Tasks',
          value: stats.total,
          color: 'bg-blue-100 text-blue-600',
          icon: ClipboardList
        }, {
          label: 'Pending',
          value: stats.pending,
          color: 'bg-yellow-100 text-yellow-600',
          icon: ClipboardList
        }, {
          label: 'Approved',
          value: stats.approved,
          color: 'bg-green-100 text-green-600',
          icon: CheckCircle
        }, {
          label: 'Rejected',
          value: stats.rejected,
          color: 'bg-red-100 text-red-600',
          icon: XCircle
        }].map((stat, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className={`${stat.color} rounded-full p-3`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex justify-center space-x-10 px-6 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-t-2xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-4 font-semibold text-sm transition-colors duration-300 ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-blue-600'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'pending' && (
            <div className="space-y-4">
              {pendingTasks.length === 0 ? (
                <div className="text-center py-12">
                  <ClipboardList className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No pending tasks</h3>
                  <p className="mt-1 text-sm text-gray-500">All submitted tasks have been reviewed.</p>
                </div>
              ) : (
                <div>
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-sm font-semibold text-blue-800">Review Guidelines</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Points are automatically calculated and awarded based on task type and priority. 
                      Approved tasks will immediately award points to the submitter.
                    </p>
                  </div>
                  {pendingTasks.map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      showActions={true}
                      onReview={handleTaskReview}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          {activeTab === 'stats' && <AdminStats />}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
