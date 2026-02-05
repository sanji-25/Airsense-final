import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { 
  X, User, Bell, MapPin, Palette, Shield, LogOut, 
  ChevronRight, Moon, Sun, Volume2, Mail, Smartphone,
  Globe, Thermometer, AlertTriangle, Wifi, WifiOff
} from 'lucide-react';
import { toast } from 'sonner';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
  const { user, signOut, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    aqiAlerts: true,
  });
  
  const [preferences, setPreferences] = useState({
    temperatureUnit: 'celsius',
    defaultCity: 'San Francisco',
    theme: 'dark',
  });

  const [liveDataEnabled, setLiveDataEnabled] = useState(() => {
    const stored = localStorage.getItem('aqi-live-data-enabled');
    return stored === null ? true : stored === 'true';
  });

  const handleLiveDataToggle = () => {
    const newValue = !liveDataEnabled;
    setLiveDataEnabled(newValue);
    localStorage.setItem('aqi-live-data-enabled', String(newValue));
    toast.success(newValue ? 'Live data enabled' : 'Using cached data only');
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error('Failed to sign out');
    } else {
      toast.success('Signed out successfully');
      onClose();
      navigate('/');
    }
  };

  const handleLogin = () => {
    onClose();
    navigate('/auth');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 animate-[fadeIn_0.2s_ease-out]"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border/50 z-50 shadow-2xl animate-[slideInRight_0.3s_ease-out]">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-secondary/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
            {/* Account Section */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Account</h3>
              
              {isAuthenticated ? (
                <div className="bg-secondary/30 rounded-xl p-4 border border-border/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <User className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{user?.email}</p>
                      <p className="text-xs text-muted-foreground">Signed in</p>
                    </div>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="bg-secondary/30 rounded-xl p-4 border border-border/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                      <User className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Guest User</p>
                      <p className="text-xs text-muted-foreground">Sign in to save preferences</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogin}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Sign In / Sign Up
                  </button>
                </div>
              )}
            </section>

            {/* Notifications */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Notifications</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Email Alerts</span>
                  </div>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, email: !prev.email }))}
                    className={`w-10 h-6 rounded-full transition-colors relative ${
                      notifications.email ? 'bg-primary' : 'bg-secondary'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                      notifications.email ? 'left-5' : 'left-1'
                    }`} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Push Notifications</span>
                  </div>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, push: !prev.push }))}
                    className={`w-10 h-6 rounded-full transition-colors relative ${
                      notifications.push ? 'bg-primary' : 'bg-secondary'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                      notifications.push ? 'left-5' : 'left-1'
                    }`} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">AQI Danger Alerts</span>
                  </div>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, aqiAlerts: !prev.aqiAlerts }))}
                    className={`w-10 h-6 rounded-full transition-colors relative ${
                      notifications.aqiAlerts ? 'bg-primary' : 'bg-secondary'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                      notifications.aqiAlerts ? 'left-5' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>
            </section>

            {/* Data Source */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Data Source</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    {liveDataEnabled ? (
                      <Wifi className="w-4 h-4 text-aqi-good" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-muted-foreground" />
                    )}
                    <div>
                      <span className="text-sm text-foreground">Live AQI Data</span>
                      <p className="text-xs text-muted-foreground">
                        {liveDataEnabled ? 'Fetching real-time data' : 'Using cached/demo data'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLiveDataToggle}
                    className={`w-10 h-6 rounded-full transition-colors relative ${
                      liveDataEnabled ? 'bg-aqi-good' : 'bg-secondary'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                      liveDataEnabled ? 'left-5' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>
            </section>

            {/* Preferences */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Preferences</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Thermometer className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Temperature Unit</span>
                  </div>
                  <select
                    value={preferences.temperatureUnit}
                    onChange={(e) => setPreferences(prev => ({ ...prev, temperatureUnit: e.target.value }))}
                    className="bg-secondary border border-border/50 rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="celsius">Celsius (°C)</option>
                    <option value="fahrenheit">Fahrenheit (°F)</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Default City</span>
                  </div>
                  <select
                    value={preferences.defaultCity}
                    onChange={(e) => setPreferences(prev => ({ ...prev, defaultCity: e.target.value }))}
                    className="bg-secondary border border-border/50 rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="San Francisco">San Francisco</option>
                    <option value="New York">New York</option>
                    <option value="London">London</option>
                    <option value="Tokyo">Tokyo</option>
                    <option value="Paris">Paris</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Moon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Theme</span>
                  </div>
                  <div className="flex gap-1 bg-secondary rounded-lg p-1">
                    <button
                      onClick={() => setPreferences(prev => ({ ...prev, theme: 'dark' }))}
                      className={`p-1.5 rounded-md transition-colors ${
                        preferences.theme === 'dark' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      <Moon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPreferences(prev => ({ ...prev, theme: 'light' }))}
                      className={`p-1.5 rounded-md transition-colors ${
                        preferences.theme === 'light' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      <Sun className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* About */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">About</h3>
              <div className="bg-secondary/20 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Version</span>
                  <span className="text-foreground">1.0.0</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Data Source</span>
                  <span className="text-foreground">AQICN API</span>
                </div>
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border/50">
            <button
              onClick={() => toast.success('Settings saved!')}
              className="w-full py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsPanel;
