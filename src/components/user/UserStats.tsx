import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTask } from '../../contexts/TaskContext';
import { Award, Calendar, TrendingUp, Target } from 'lucide-react';

const UserStats: React.FC = () => {
  const { user } = useAuth();
  const { getUserTasks } = useTask();
  const userTasks = getUserTasks(user?.id || '');

  const approvedTasks = userTasks.filter(task => task.status === 'approved');
  const totalPointsEarned = approvedTasks.reduce((sum, task) => sum + task.points, 0);
  const averagePoints = approvedTasks.length > 0 ? totalPointsEarned / approvedTasks.length : 0;

  const tasksByType = userTasks.reduce((acc, task) => {
    acc[task.type] = (acc[task.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const joinDate = user?.joinedAt ? new Date(user.joinedAt) : new Date();
  const daysSinceJoined = Math.floor((Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24));

  const statCards = [
    {
      icon: <Award className="h-8 w-8 text-yellow-500" />,
      value: user?.points || 0,
      label: 'Total Points',
      gradient: 'from-yellow-100 to-yellow-50',
    },
    {
      icon: <Target className="h-8 w-8 text-green-500" />,
      value: approvedTasks.length,
      label: 'Approved Tasks',
      gradient: 'from-green-100 to-green-50',
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-purple-500" />,
      value: averagePoints.toFixed(1),
      label: 'Avg Points/Task',
      gradient: 'from-purple-100 to-purple-50',
    },
    {
      icon: <Calendar className="h-8 w-8 text-orange-500" />,
      value: daysSinceJoined,
      label: 'Days Active',
      gradient: 'from-orange-100 to-orange-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${card.gradient} rounded-2xl p-6 shadow-md border border-gray-200 hover:shadow-xl transition-shadow duration-300`}
          >
            <div className="flex items-center">
              <div className="p-3 bg-white rounded-full shadow-md">{card.icon}</div>
              <div className="ml-4">
                <div className="text-3xl font-extrabold text-gray-800">{card.value}</div>
                <div className="text-sm text-gray-600">{card.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Task Distribution */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-md">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">📊 Task Distribution</h3>
        <div className="space-y-4">
          {Object.entries(tasksByType).map(([type, count]) => (
            <div key={type} className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-sm font-semibold text-gray-600">{count}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full"
                    style={{ width: `${(count / userTasks.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-md">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">📝 Recent Activity</h3>
        <div className="space-y-3">
          {userTasks.slice(0, 5).map(task => (
            <div
              key={task.id}
              className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <div>
                <div className="text-sm font-semibold text-gray-800">{task.title}</div>
                <div className="text-xs text-gray-500">{new Date(task.submittedAt).toLocaleDateString()}</div>
              </div>
              <div
                className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${
                  task.status === 'approved'
                    ? 'bg-green-100 text-green-700'
                    : task.status === 'rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {task.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserStats;
