import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTask } from '../../contexts/TaskContext';
import { useNotification } from '../../contexts/NotificationContext';
import { Send, AlertCircle, Calculator } from 'lucide-react';

const TaskSubmissionForm: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'research' | 'development' | 'design' | 'content' | 'testing'>('research');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [requirements, setRequirements] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const { submitTask, calculateTaskPoints } = useTask();
  const { addNotification } = useNotification();

  const taskTypes = [
    { value: 'research', label: 'Research', basePoints: 10, description: 'Market research, data analysis, etc.' },
    { value: 'development', label: 'Development', basePoints: 25, description: 'Code development, bug fixes, etc.' },
    { value: 'design', label: 'Design', basePoints: 20, description: 'UI/UX design, graphics, etc.' },
    { value: 'content', label: 'Content', basePoints: 15, description: 'Writing, documentation, etc.' },
    { value: 'testing', label: 'Testing', basePoints: 12, description: 'QA testing, user testing, etc.' },
  ];

  const selectedTaskType = taskTypes.find((t) => t.value === type);
  const calculatedPoints = calculateTaskPoints(type, priority);

  const handleRequirementChange = (key: string, value: string) => {
    setRequirements((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      submitTask({
        title,
        description,
        type,
        priority,
        submittedBy: user.id,
        requirements,
      });
      setTitle('');
      setDescription('');
      setType('research');
      setPriority('medium');
      setRequirements({});
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Submission Failed',
        message: 'Failed to submit task. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const InputWrapper = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-1">
      <label className="block text-sm font-semibold text-gray-800">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="bg-white/70 backdrop-blur-lg shadow-xl rounded-2xl border border-gray-200 p-8 animate-fadeIn">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit a New Task</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Task Title & Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputWrapper label="Task Title">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="Enter a descriptive title"
              required
            />
          </InputWrapper>

          <InputWrapper label="Task Type">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              {taskTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label} (Base: {t.basePoints} pts)
                </option>
              ))}
            </select>
          </InputWrapper>
        </div>

        {/* Priority */}
        <InputWrapper label="Priority Level">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          >
            <option value="low">Low Priority (1x)</option>
            <option value="medium">Medium Priority (1.5x)</option>
            <option value="high">High Priority (2x)</option>
          </select>
        </InputWrapper>

        {/* Points Calculator */}
        <div className="bg-green-100/70 border border-green-200 rounded-xl p-4 flex items-start shadow-sm">
          <Calculator className="h-6 w-6 text-green-500 mt-1" />
          <div className="ml-3">
            <h4 className="font-semibold text-green-900">Points Calculator</h4>
            <p className="text-green-800 text-sm">
              <strong>{selectedTaskType?.label}</strong> ({selectedTaskType?.basePoints} base) ×{' '}
              <strong>{priority}</strong> priority ={' '}
              <span className="text-lg font-bold">{calculatedPoints} points</span>
            </p>
            <p className="text-xs text-green-700">Points are awarded upon admin approval.</p>
          </div>
        </div>

        {/* Info Card */}
        {selectedTaskType && (
          <div className="bg-blue-100/70 border border-blue-200 rounded-xl p-4 flex items-start shadow-sm">
            <AlertCircle className="h-6 w-6 text-blue-500 mt-1" />
            <div className="ml-3">
              <h4 className="font-semibold text-blue-900">{selectedTaskType.label} Task</h4>
              <p className="text-sm text-blue-800">{selectedTaskType.description}</p>
            </div>
          </div>
        )}

        {/* Description */}
        <InputWrapper label="Description">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            placeholder="Provide detailed information about your task"
            required
          />
        </InputWrapper>

        {/* Dynamic Fields */}
        <div className="space-y-6">{/* Reuse your renderTaskSpecificFields() here */}</div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:opacity-50"
        >
          <Send className="h-5 w-5" />
          <span>{submitting ? 'Submitting...' : `Submit Task (${calculatedPoints} pts)`}</span>
        </button>
      </form>
    </div>
  );
};

export default TaskSubmissionForm;
