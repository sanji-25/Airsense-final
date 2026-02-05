import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';

export interface Notification {
  id: string;
  type: 'alert' | 'warning' | 'info';
  title: string;
  message: string;
  time: string;
  timestamp: number;
  read: boolean;
  cityName?: string;
  aqi?: number;
}

interface WatchedCity {
  id: string;
  name: string;
  aqi: number;
}

interface NotificationsContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'time' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismissNotification: (id: string) => void;
  clearAll: () => void;
  checkAQIThresholds: (cities: WatchedCity[]) => void;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

const AQI_THRESHOLDS = {
  HAZARDOUS: 300,
  VERY_UNHEALTHY: 200,
  UNHEALTHY: 150,
  UNHEALTHY_SENSITIVE: 100,
};

const getTimeAgo = (timestamp: number): string => {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [alertedCities, setAlertedCities] = useState<Set<string>>(new Set());

  // Update relative times every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications(prev => 
        prev.map(n => ({ ...n, time: getTimeAgo(n.timestamp) }))
      );
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'time' | 'read'>) => {
    const now = Date.now();
    const newNotification: Notification = {
      ...notification,
      id: `notif-${now}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      time: 'Just now',
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep max 50 notifications
  }, []);

  const checkAQIThresholds = useCallback((cities: WatchedCity[]) => {
    cities.forEach(city => {
      const alertKey = `${city.name}-${Math.floor(city.aqi / 50) * 50}`; // Alert once per 50 AQI range
      
      if (alertedCities.has(alertKey)) return;

      let notification: Omit<Notification, 'id' | 'timestamp' | 'time' | 'read'> | null = null;

      if (city.aqi >= AQI_THRESHOLDS.HAZARDOUS) {
        notification = {
          type: 'alert',
          title: `⚠️ Hazardous AQI - ${city.name}`,
          message: `Air quality is hazardous (AQI ${city.aqi}). Everyone should avoid outdoor activities.`,
          cityName: city.name,
          aqi: city.aqi,
        };
      } else if (city.aqi >= AQI_THRESHOLDS.VERY_UNHEALTHY) {
        notification = {
          type: 'alert',
          title: `🔴 Very Unhealthy - ${city.name}`,
          message: `Air quality is very unhealthy (AQI ${city.aqi}). Health warnings for everyone.`,
          cityName: city.name,
          aqi: city.aqi,
        };
      } else if (city.aqi >= AQI_THRESHOLDS.UNHEALTHY) {
        notification = {
          type: 'warning',
          title: `🟠 Unhealthy AQI - ${city.name}`,
          message: `Air quality is unhealthy (AQI ${city.aqi}). Sensitive groups should limit outdoor exposure.`,
          cityName: city.name,
          aqi: city.aqi,
        };
      } else if (city.aqi >= AQI_THRESHOLDS.UNHEALTHY_SENSITIVE) {
        notification = {
          type: 'warning',
          title: `🟡 Moderate AQI - ${city.name}`,
          message: `Air quality is moderate (AQI ${city.aqi}). Unusually sensitive people should consider limiting outdoor activity.`,
          cityName: city.name,
          aqi: city.aqi,
        };
      }

      if (notification) {
        addNotification(notification);
        setAlertedCities(prev => new Set(prev).add(alertKey));
      }
    });
  }, [alertedCities, addNotification]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationsContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      dismissNotification,
      clearAll,
      checkAQIThresholds,
    }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};
