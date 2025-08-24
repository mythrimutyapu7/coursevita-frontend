import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import NotificationDropdown from '../notifications/NotificationDropdown';
import { LogOut, User, Award } from 'lucide-react';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-sm border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Award className="h-8 w-8 text-blue-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">ProofWork</span>
          </div>
                   
          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            <NotificationDropdown />
            
            <div className="flex items-center space-x-2">
              <div className="bg-blue-100 rounded-full p-2">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user?.username}</p>
                {/* Only show points for non-admin users */}
                {user?.role !== 'admin' && (
                  <p className="text-gray-500">{user?.points || 0} points</p>
                )}
              </div>
            </div>
                     
            <button
              onClick={logout}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;