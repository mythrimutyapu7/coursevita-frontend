import React from 'react';
import { useTask } from '../../contexts/TaskContext';
import { TrendingUp, Users, Clock, Award } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminStats: React.FC = () => {
  const { tasks } = useTask();

  const tasksByType = tasks.reduce((acc, task) => {
    acc[task.type] = (acc[task.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const tasksByStatus = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalPointsAwarded = tasks
    .filter((task) => task.status === 'approved')
    .reduce((sum, task) => sum + task.points, 0);

  const averageReviewTime = 2.5; // Mock data
  const uniqueUsers = new Set(tasks.map((task) => task.submittedBy)).size;

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="space-y-10">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Points Awarded', value: totalPointsAwarded, color: 'blue', icon: Award },
          { label: 'Active Users', value: uniqueUsers, color: 'green', icon: Users },
          { label: 'Avg Review Time', value: `${averageReviewTime}h`, color: 'purple', icon: Clock },
          {
            label: 'Approval Rate',
            value: `${tasks.length > 0 ? Math.round((tasksByStatus.approved || 0) / tasks.length * 100) : 0}%`,
            color: 'orange',
            icon: TrendingUp,
          },
        ].map(({ label, value, color, icon: Icon }, idx) => (
          <motion.div
            key={idx}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            className={`p-6 rounded-2xl shadow-lg bg-gradient-to-br from-${color}-100/70 to-${color}-200/70 
              backdrop-blur-md border border-${color}-300/40 hover:scale-105 transform transition`}
          >
            <div className="flex items-center">
              <Icon className={`h-10 w-10 text-${color}-700`} />
              <div className="ml-4">
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                <p className={`text-${color}-800 font-medium`}>{label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Task Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="p-6 rounded-2xl shadow-md bg-white/70 backdrop-blur-md border border-gray-200"
        >
          <h3 className="text-lg font-semibold mb-4">📌 Tasks by Type</h3>
          <div className="space-y-4">
            {Object.entries(tasksByType).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="capitalize font-medium">{type}</span>
                <div className="flex items-center space-x-3">
                  <span className="text-gray-600">{count}</span>
                  <div className="w-28 bg-gray-200 h-2 rounded-full overflow-hidden">
                    <motion.div
                      className="bg-blue-500 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(count / tasks.length) * 100}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="p-6 rounded-2xl shadow-md bg-white/70 backdrop-blur-md border border-gray-200"
        >
          <h3 className="text-lg font-semibold mb-4">📊 Task Status Distribution</h3>
          <div className="space-y-4">
            {Object.entries(tasksByStatus).map(([status, count]) => {
              const colors: Record<string, string> = {
                pending: 'bg-yellow-500',
                approved: 'bg-green-500',
                rejected: 'bg-red-500',
              };
              return (
                <div key={status} className="flex items-center justify-between">
                  <span className="capitalize font-medium">{status}</span>
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-600">{count}</span>
                    <div className="w-28 bg-gray-200 h-2 rounded-full overflow-hidden">
                      <motion.div
                        className={`${colors[status]} h-2 rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / tasks.length) * 100}%` }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="p-6 rounded-2xl shadow-md bg-white/70 backdrop-blur-md border border-gray-200"
      >
        <h3 className="text-lg font-semibold mb-4">🕒 Recent Activity</h3>
        <div className="space-y-4">
          {tasks
            .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
            .slice(0, 8)
            .map((task) => (
              <motion.div
                key={task.id}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(task.submittedAt).toLocaleDateString()} • {task.type}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    task.status === 'approved'
                      ? 'bg-green-100 text-green-700'
                      : task.status === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {task.status}
                </span>
              </motion.div>
            ))}
        </div>
      </motion.div>
    </div>
  );
};

export default AdminStats;
