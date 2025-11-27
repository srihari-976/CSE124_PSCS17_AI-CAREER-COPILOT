import React, { useState, useEffect } from 'react';
import { Bell, X, BellRing } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [permission, setPermission] = useState(Notification.permission);

  useEffect(() => {
    // Load notifications from localStorage
    const saved = localStorage.getItem('jobsphere_notifications');
    if (saved) {
      setNotifications(JSON.parse(saved));
    }

    // Check for new jobs every 5 minutes
    const interval = setInterval(checkForNewJobs, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    }
    return false;
  };

  const checkForNewJobs = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/jobs?limit=5');
      const data = await response.json();
      
      const lastCheck = localStorage.getItem('last_job_check');
      const now = new Date().toISOString();
      
      if (lastCheck && data.jobs) {
        const newJobs = data.jobs.filter(job => 
          new Date(job.created_at) > new Date(lastCheck)
        );
        
        if (newJobs.length > 0) {
          addNotification({
            id: Date.now(),
            title: 'New Government Jobs Available!',
            message: `${newJobs.length} new job${newJobs.length > 1 ? 's' : ''} posted`,
            type: 'job',
            timestamp: now
          });
          
          // Show browser notification
          if (permission === 'granted') {
            new Notification('JobSphere - New Jobs!', {
              body: `${newJobs.length} new government jobs available`,
              icon: '/icon-192.png'
            });
          }
        }
      }
      
      localStorage.setItem('last_job_check', now);
    } catch (error) {
      console.error('Failed to check for new jobs:', error);
    }
  };

  const addNotification = (notification) => {
    const updated = [notification, ...notifications].slice(0, 10); // Keep last 10
    setNotifications(updated);
    localStorage.setItem('jobsphere_notifications', JSON.stringify(updated));
  };

  const removeNotification = (id) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    localStorage.setItem('jobsphere_notifications', JSON.stringify(updated));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border z-50">
          <div className="p-4 border-b">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Notifications</h3>
              <button onClick={() => setIsOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {permission !== 'granted' && (
              <button
                onClick={requestNotificationPermission}
                className="mt-2 text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200 transition-colors flex items-center gap-1"
              >
                <BellRing size={14} />
                Enable Notifications
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{notification.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(notification.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => removeNotification(notification.id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;