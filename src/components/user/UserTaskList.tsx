import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTask } from '../../contexts/TaskContext';
import TaskCard from '../common/TaskCard';
import { FileText } from 'lucide-react';

const UserTaskList: React.FC = () => {
  const { user } = useAuth();
  const { getUserTasks } = useTask();
  const userTasks = getUserTasks(user?.id || '');

  if (userTasks.length === 0) {
    return (
      <div className="text-center py-16 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl shadow-md">
        <FileText className="mx-auto h-14 w-14 text-gray-400" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900">No Tasks Yet</h3>
        <p className="mt-2 text-sm text-gray-600">
          Submit your first task to start earning rewards!
        </p>
      </div>
    );
  }

  const pendingTasks = userTasks.filter(task => task.status === 'pending');
  const approvedTasks = userTasks.filter(task => task.status === 'approved');
  const rejectedTasks = userTasks.filter(task => task.status === 'rejected');

  return (
    <div className="space-y-8">
      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-yellow-100/60 backdrop-blur-md border border-yellow-300/50 rounded-2xl p-6 shadow-lg hover:scale-105 transition-transform duration-300">
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-700">{pendingTasks.length}</div>
            <div className="mt-1 text-sm font-medium text-yellow-800">Pending Review</div>
          </div>
        </div>

        <div className="bg-green-100/60 backdrop-blur-md border border-green-300/50 rounded-2xl p-6 shadow-lg hover:scale-105 transition-transform duration-300">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-700">{approvedTasks.length}</div>
            <div className="mt-1 text-sm font-medium text-green-800">Approved</div>
          </div>
        </div>

        <div className="bg-red-100/60 backdrop-blur-md border border-red-300/50 rounded-2xl p-6 shadow-lg hover:scale-105 transition-transform duration-300">
          <div className="text-center">
            <div className="text-3xl font-bold text-red-700">{rejectedTasks.length}</div>
            <div className="mt-1 text-sm font-medium text-red-800">Rejected</div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {userTasks.map(task => (
          <div
            key={task.id}
            className="transform hover:scale-[1.01] transition-transform duration-300"
          >
            <TaskCard task={task} showActions={false} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserTaskList;
