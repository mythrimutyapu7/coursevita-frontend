import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { user } = useAuth();

  const addNotification = (notificationData: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    };
        
    setNotifications(prev => [newNotification, ...prev]);

    // Auto remove after 5 seconds
    setTimeout(() => {
      removeNotification(newNotification.id);
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Listen for task-related events
  useEffect(() => {
    const handleTaskReviewed = (event: CustomEvent) => {
      const { task, pointsAwarded } = event.detail;
      
      // Only notify the user who submitted the task (not admin)
      if (user && user.role !== 'admin' && task.submittedBy === user.id) {
        if (task.status === 'approved') {
          addNotification({
            type: 'success',
            title: 'Task Approved!',
            message: `Congratulations! Your task "${task.title}" has been approved and you've earned ${pointsAwarded} points!`
          });
        } else if (task.status === 'rejected') {
          addNotification({
            type: 'warning',
            title: 'Task Needs Revision',
            message: `Your task "${task.title}" requires some changes. Please review the feedback and resubmit.`
          });
        }
      }
    };

    // Add event listeners - only for task review notifications
    window.addEventListener('taskReviewed', handleTaskReviewed as EventListener);

    // Cleanup
    return () => {
      window.removeEventListener('taskReviewed', handleTaskReviewed as EventListener);
    };
  }, [user]);

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      removeNotification,
      clearNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
};