import { LayoutGrid, Map, BarChart3, Target, FileText, Layers, Settings, LogOut, ChevronLeft, ChevronRight, User } from 'lucide-react';
import logo from '@/assets/logo.png';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import SettingsPanel from './SettingsPanel';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onExpandChange?: (expanded: boolean) => void;
}

const menuItems = [
  { id: 'dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { id: 'map', icon: Map, label: 'Map View' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  { id: 'sensors', icon: Target, label: 'Sensors' },
  { id: 'reports', icon: FileText, label: 'Reports' },
  { id: 'layers', icon: Layers, label: 'Layers' },
];

const Sidebar = ({ activeTab, onTabChange, onExpandChange }: SidebarProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { user, signOut, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleToggle = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    onExpandChange?.(newState);
  };

  const handleAuthClick = () => {
    if (isAuthenticated) {
      signOut();
    } else {
      navigate('/auth');
    }
  };

  return (
    <aside 
      className={`fixed left-0 top-0 h-full bg-card/95 backdrop-blur-xl border-r border-border/50 z-50 flex flex-col transition-all duration-300 ease-out ${
        isExpanded ? 'w-48' : 'w-16'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-border/50 px-2">
        <img 
          src={logo} 
          alt="404 Coders" 
          className={`transition-all duration-300 ${isExpanded ? 'h-10 w-auto' : 'h-8 w-8 object-contain'}`}
        />
      </div>

      {/* Toggle button */}
      <button
        onClick={handleToggle}
        className="absolute -right-3 top-20 w-6 h-6 bg-card border border-border/50 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200 z-50"
      >
        {isExpanded ? (
          <ChevronLeft className="w-3.5 h-3.5" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Main menu */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-primary/20 text-primary'
                  : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
              }`}
              title={!isExpanded ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`} />
              <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom menu */}
      <div className="py-4 px-2 space-y-1 border-t border-border/50">
        {/* Settings */}
        <button
          onClick={() => setShowSettings(true)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-all duration-200"
          title={!isExpanded ? 'Settings' : undefined}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
            isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
          }`}>
            Settings
          </span>
        </button>

        {/* Auth button */}
        <button
          onClick={handleAuthClick}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-all duration-200"
          title={!isExpanded ? (isAuthenticated ? 'Sign Out' : 'Sign In') : undefined}
        >
          {isAuthenticated ? (
            <LogOut className="w-5 h-5 flex-shrink-0" />
          ) : (
            <User className="w-5 h-5 flex-shrink-0" />
          )}
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
            isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
          }`}>
            {isAuthenticated ? 'Sign Out' : 'Sign In'}
          </span>
        </button>
      </div>

      {/* Settings Panel */}
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </aside>
  );
};

export default Sidebar;
