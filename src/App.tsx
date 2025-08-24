// src/App.tsx
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TaskProvider } from './contexts/TaskContext';
import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import UserDashboard from './components/user/UserDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import Navigation from './components/layout/Navigation';
import NotificationToast from './components/notifications/NotificationToast';
import { initSocket, getSocket } from './socket';  // <— add

function AppContent() {
  const { user, loading } = useAuth();
  const { addNotification } = useNotification();   // <— add

  useEffect(() => {
    if (!user) return;
    const s = initSocket(undefined, user.id, user.role);
    const handler = (payload: any) => {
      // pipe backend notifications into your NotificationContext
      addNotification({
        type: payload.type === 'submissionRejected' ? 'error'
             : payload.type === 'submissionApproved' ? 'success'
             : 'info',
        title: payload.title || 'Notification',
        message: payload.message || ''
      });
    };
    getSocket()?.on('newNotification', handler);
    return () => {
      getSocket()?.off('newNotification', handler);
    };
  }, [user?.id]); // eslint-disable-line

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="pt-16">
        <Routes>
          <Route 
            path="/dashboard" 
            element={user.role === 'admin' ? <AdminDashboard /> : <UserDashboard />} 
          />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </main>
      <NotificationToast />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <TaskProvider>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
        </TaskProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
