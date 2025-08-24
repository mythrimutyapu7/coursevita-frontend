import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Task {
  id: string;
  title: string;
  description: string;
  type: 'research' | 'development' | 'design' | 'content' | 'testing';
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected';
  submittedBy: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  points: number;
  requirements: Record<string, any>;
}

interface TaskContextType {
  tasks: Task[];
  submitTask: (task: Omit<Task, 'id' | 'submittedAt' | 'status' | 'points'>) => void;
  reviewTask: (taskId: string, status: 'approved' | 'rejected', reviewerId: string) => void;
  getUserTasks: (userId: string) => Task[];
  getPendingTasks: () => Task[];
  getTaskStats: () => {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  calculateTaskPoints: (type: string, priority: string) => number;
}

const TaskContext = createContext<TaskContextType | null>(null);

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('tasks', JSON.stringify(newTasks));
  };

  // Dynamic point calculation based on task type and priority
  const calculateTaskPoints = (type: string, priority: string): number => {
    const basePoints: Record<string, number> = {
      'research': 10,
      'development': 25,
      'design': 20,
      'content': 15,
      'testing': 12
    };

    const priorityMultiplier: Record<string, number> = {
      'low': 1,
      'medium': 1.5,
      'high': 2
    };

    const base = basePoints[type] || 10;
    const multiplier = priorityMultiplier[priority] || 1;
    
    return Math.round(base * multiplier);
  };

  const submitTask = (taskData: Omit<Task, 'id' | 'submittedAt' | 'status' | 'points'>) => {
    const calculatedPoints = calculateTaskPoints(taskData.type, taskData.priority);
    
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      submittedAt: new Date().toISOString(),
      status: 'pending',
      points: calculatedPoints
    };
        
    const newTasks = [...tasks, newTask];
    saveTasks(newTasks);

    // Dispatch custom event for notifications
    window.dispatchEvent(new CustomEvent('taskSubmitted', { 
      detail: { task: newTask } 
    }));
  };

  const reviewTask = (taskId: string, status: 'approved' | 'rejected', reviewerId: string) => {
    const taskToReview = tasks.find(task => task.id === taskId);
    if (!taskToReview) return;

    const newTasks = tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status,
          reviewedAt: new Date().toISOString(),
          reviewedBy: reviewerId
        };
      }
      return task;
    });
    
    saveTasks(newTasks);

    // Handle point distribution and notifications
    if (status === 'approved') {
      // Update user points in localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const userIndex = users.findIndex((u: any) => u.id === taskToReview.submittedBy);
      
      if (userIndex !== -1) {
        users[userIndex].points = (users[userIndex].points || 0) + taskToReview.points;
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user if they are the task submitter
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
          const currentUserObj = JSON.parse(currentUser);
          if (currentUserObj.id === taskToReview.submittedBy) {
            currentUserObj.points = users[userIndex].points;
            localStorage.setItem('currentUser', JSON.stringify(currentUserObj));
          }
        }
      }
    }

    // Dispatch custom events for notifications
    window.dispatchEvent(new CustomEvent('taskReviewed', { 
      detail: { 
        task: { ...taskToReview, status, reviewedAt: new Date().toISOString() },
        pointsAwarded: status === 'approved' ? taskToReview.points : 0
      } 
    }));
  };

  const getUserTasks = (userId: string) => {
    return tasks.filter(task => task.submittedBy === userId);
  };

  const getPendingTasks = () => {
    return tasks.filter(task => task.status === 'pending');
  };

  const getTaskStats = () => {
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      approved: tasks.filter(t => t.status === 'approved').length,
      rejected: tasks.filter(t => t.status === 'rejected').length
    };
  };

  return (
    <TaskContext.Provider value={{
      tasks,
      submitTask,
      reviewTask,
      getUserTasks,
      getPendingTasks,
      getTaskStats,
      calculateTaskPoints
    }}>
      {children}
    </TaskContext.Provider>
  );
};