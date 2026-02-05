import { useState, useRef, useEffect } from 'react';
import { Bell, User, LogOut, Settings, ChevronDown, AlertTriangle, Wind, Droplets, Check, X, Trash2, Calendar, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/contexts/NotificationsContext';

interface DashboardHeaderProps {
  location: string;
}

const DashboardHeader = ({ location }: DashboardHeaderProps) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const { user, signOut, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    dismissNotification,
    clearAll 
  } = useNotifications();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setShowDropdown(false);
  };

  const handleAuthClick = () => {
    if (isAuthenticated) {
      setShowDropdown(!showDropdown);
    } else {
      navigate('/auth');
    }
  };

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
    setShowDropdown(false);
  };

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dismissNotification(id);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'warning':
        return <Wind className="w-4 h-4 text-aqi-moderate" />;
      default:
        return <Droplets className="w-4 h-4 text-primary" />;
    }
  };

  const getNotificationBg = (type: string) => {
    switch (type) {
      case 'alert':
        return 'bg-destructive/10';
      case 'warning':
        return 'bg-aqi-moderate/10';
      default:
        return 'bg-primary/10';
    }
  };

  const displayName = user?.email?.split('@')[0] || 'User';

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', { 
    weekday: 'short',
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });

  return (
     <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 md:mb-6 w-full relative">
       <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground tracking-tight">
        <span className="hidden sm:inline">Air Quality Dashboard - </span>
        <span className="sm:hidden">AQI - </span>
         <span className="text-gradient">{location}</span>
      </h1>

      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
        {/* Live indicator + Date - hidden on small screens, visible on md+ */}
         <div className="hidden lg:flex items-center gap-3 px-4 py-2.5 bg-card/60 backdrop-blur-xl rounded-xl border border-white/[0.08] shadow-lg shadow-black/10">
          <div className="flex items-center gap-1.5">
             <div className="relative">
               <Radio className="w-3.5 h-3.5 text-aqi-good" />
               <div className="absolute inset-0 animate-ping">
                 <Radio className="w-3.5 h-3.5 text-aqi-good opacity-50" />
               </div>
             </div>
            <span className="text-xs font-medium text-aqi-good">LIVE</span>
          </div>
           <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Icons - right corner */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button 
            onClick={handleNotificationClick}
             className={`p-2.5 rounded-xl transition-all duration-200 relative ${
               showNotifications ? 'bg-secondary shadow-lg' : 'hover:bg-secondary/50 hover:scale-105'
            }`}
          >
            <Bell className={`w-5 h-5 ${showNotifications ? 'text-primary' : 'text-muted-foreground'}`} />
            {unreadCount > 0 && (
               <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-br from-destructive to-destructive/80 rounded-full flex items-center justify-center text-[10px] font-bold text-destructive-foreground shadow-lg shadow-destructive/30">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications dropdown */}
          {showNotifications && (
             <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 top-16 sm:top-full sm:mt-2 w-auto sm:w-80 md:w-96 bg-card/95 backdrop-blur-2xl border border-white/[0.08] rounded-2xl shadow-2xl shadow-black/20 overflow-hidden z-50 animate-[fadeInUp_0.2s_ease-out]">
               <div className="p-4 border-b border-white/5 flex items-center justify-between bg-gradient-to-b from-white/[0.02] to-transparent">
                <div className="flex items-center gap-2">
                   <div className="p-1.5 rounded-lg bg-primary/10">
                     <Bell className="w-4 h-4 text-primary" />
                   </div>
                  <h3 className="font-semibold text-foreground">AQI Alerts</h3>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-primary/20 text-primary text-xs rounded-full font-medium">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllAsRead}
                      className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      Read all
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button 
                      onClick={clearAll}
                      className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto bg-card scrollbar-thin">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium">No alerts</p>
                    <p className="text-xs mt-1">AQI alerts from your watchlist will appear here</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => markAsRead(notification.id)}
                      className={`p-3 border-b border-border/50 cursor-pointer transition-colors group ${
                        notification.read ? 'bg-card' : 'bg-primary/5'
                      } hover:bg-secondary/50`}
                    >
                      <div className="flex gap-3">
                        <div className={`mt-0.5 p-1.5 rounded-lg ${getNotificationBg(notification.type)}`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-foreground">
                              {notification.title}
                            </p>
                            <button
                              onClick={(e) => handleDismiss(notification.id, e)}
                              className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-secondary rounded transition-all"
                            >
                              <X className="w-3.5 h-3.5 text-muted-foreground" />
                            </button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] text-muted-foreground">{notification.time}</span>
                            {notification.aqi && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                                notification.aqi >= 200 ? 'bg-aqi-very-unhealthy/20 text-aqi-very-unhealthy' :
                                notification.aqi >= 150 ? 'bg-aqi-unhealthy/20 text-aqi-unhealthy' :
                                notification.aqi >= 100 ? 'bg-aqi-moderate/20 text-aqi-moderate' :
                                'bg-aqi-good/20 text-aqi-good'
                              }`}>
                                AQI {notification.aqi}
                              </span>
                            )}
                            {!notification.read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="p-2 border-t border-border bg-card">
                  <p className="text-center text-xs text-muted-foreground">
                    Alerts based on your watchlist cities
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* User menu */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={handleAuthClick}
             className="flex items-center gap-2 p-1.5 pr-3 hover:bg-secondary/50 rounded-xl transition-all duration-200 hover:scale-[1.02]"
          >
             <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
            </div>
            <div className="hidden md:block text-left">
              <span className="text-sm text-muted-foreground">
                {isAuthenticated ? 'Hello, ' : ''}
                <span className="text-foreground font-medium">
                  {isAuthenticated ? displayName : 'Sign In'}
                </span>
              </span>
            </div>
            {isAuthenticated && (
              <ChevronDown className={`hidden sm:block w-4 h-4 text-muted-foreground transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
            )}
          </button>

          {/* User dropdown menu */}
          {showDropdown && isAuthenticated && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 animate-[fadeInUp_0.2s_ease-out]">
              <div className="p-3 border-b border-border bg-card">
                <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Signed in</p>
              </div>
              
              <div className="p-1.5 bg-card">
                <button
                  onClick={() => {
                    setShowDropdown(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-foreground hover:bg-secondary/50 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4 text-muted-foreground" />
                  Settings
                </button>
                
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
