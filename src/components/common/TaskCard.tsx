import React from 'react';
import { Task } from '../../contexts/TaskContext';
import { CheckCircle, XCircle, Clock, User, Calendar, Star } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  showActions: boolean;
  onReview?: (taskId: string, status: 'approved' | 'rejected', task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, showActions, onReview }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      default:
        return 'text-green-600';
    }
  };

  const getTypeIcon = (type: string) => {
    const typeIcons = {
      research: '🔍',
      development: '💻',
      design: '🎨',
      content: '📝',
      testing: '🧪'
    };
    return typeIcons[type as keyof typeof typeIcons] || '📋';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-3">
          <div className="text-2xl">{getTypeIcon(task.type)}</div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
              <div className="flex items-center space-x-1">
                <User className="h-4 w-4" />
                <span>User #{task.submittedBy.slice(-6)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>{new Date(task.submittedAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4" />
                <span>{task.points} pts</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(task.status)}`}>
            {task.status}
          </span>
          <span className={`text-sm font-medium ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
        </div>
      </div>

      <p className="text-gray-700 mb-4 line-clamp-3">{task.description}</p>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600 bg-gray-50 px-3 py-1 rounded-full">
          Type: {task.type.charAt(0).toUpperCase() + task.type.slice(1)}
        </div>

        {showActions && task.status === 'pending' && onReview && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onReview(task.id, 'rejected', task)}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
            >
              <XCircle className="h-4 w-4" />
              <span>Reject</span>
            </button>
            <button
              onClick={() => onReview(task.id, 'approved', task)}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-green-600 bg-green-50 rounded-md hover:bg-green-100 transition-colors"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Approve</span>
            </button>
          </div>
        )}

        {task.status !== 'pending' && task.reviewedAt && (
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Reviewed {new Date(task.reviewedAt).toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;