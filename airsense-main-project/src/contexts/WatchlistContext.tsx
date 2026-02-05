 import { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { useNotifications } from './NotificationsContext';
 import { supabase } from '@/integrations/supabase/client';
 import { User } from '@supabase/supabase-js';

export interface WatchLocation {
  id: string;
  name: string;
  flag: string;
  aqi: number;
  label: string;
  weather: string;
  temp: { high: number; low: number };
  wind: number;
}

 interface WatchlistDbRow {
   location_id: string;
   name: string;
   flag: string;
   position: number;
 }
 
interface WatchlistContextType {
  watchLocations: WatchLocation[];
   isLoading: boolean;
   isSynced: boolean;
  addLocation: (location: WatchLocation) => void;
  removeLocation: (id: string) => void;
  updateLocation: (id: string, updates: Partial<WatchLocation>) => void;
  reorderLocations: (activeId: string, overId: string) => void;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

 // Function to get default AQI data for a location (will be updated by real API calls)
 const getDefaultAQIData = (): Omit<WatchLocation, 'id' | 'name' | 'flag'> => ({
   aqi: 50,
   label: 'Moderate',
   weather: '⛅',
   temp: { high: 25, low: 15 },
   wind: 10,
 });
 
const defaultLocations: WatchLocation[] = [
  { id: '1', name: 'Ho Chi Minh City', flag: '🇻🇳', aqi: 150, label: 'Unhealthy', weather: '⛅', temp: { high: 34, low: 26 }, wind: 17.8 },
  { id: '2', name: 'New York', flag: '🇺🇸', aqi: 85, label: 'Moderate', weather: '⛅', temp: { high: 20, low: 12 }, wind: 20.8 },
  { id: '3', name: 'Paris', flag: '🇫🇷', aqi: 75, label: 'Moderate', weather: '🌤️', temp: { high: 22, low: 14 }, wind: 9.8 },
  { id: '4', name: 'Delhi', flag: '🇮🇳', aqi: 245, label: 'Very Unhealthy', weather: '🌥️', temp: { high: 35, low: 28 }, wind: 4.1 },
  { id: '5', name: 'Tokyo', flag: '🇯🇵', aqi: 42, label: 'Good', weather: '☀️', temp: { high: 18, low: 10 }, wind: 12.5 },
  { id: '6', name: 'London', flag: '🇬🇧', aqi: 62, label: 'Moderate', weather: '🌧️', temp: { high: 15, low: 8 }, wind: 22.3 },
  { id: '7', name: 'Sydney', flag: '🇦🇺', aqi: 28, label: 'Good', weather: '☀️', temp: { high: 26, low: 18 }, wind: 15.2 },
  { id: '8', name: 'Beijing', flag: '🇨🇳', aqi: 185, label: 'Unhealthy', weather: '🌥️', temp: { high: 28, low: 18 }, wind: 8.5 },
];

export const WatchlistProvider = ({ children }: { children: ReactNode }) => {
  const [watchLocations, setWatchLocations] = useState<WatchLocation[]>(defaultLocations);
   const [isLoading, setIsLoading] = useState(true);
   const [isSynced, setIsSynced] = useState(false);
   const [user, setUser] = useState<User | null>(null);
   const isInitialMount = useRef(true);
   const skipNextSave = useRef(false);
  const { checkAQIThresholds, addNotification } = useNotifications();

   // Listen for auth state changes
   useEffect(() => {
     const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
       setUser(session?.user ?? null);
     });
 
     supabase.auth.getSession().then(({ data: { session } }) => {
       setUser(session?.user ?? null);
     });
 
     return () => subscription.unsubscribe();
   }, []);
 
   // Load watchlist from database when user logs in
   useEffect(() => {
     const loadWatchlist = async () => {
       if (!user) {
         setIsLoading(false);
         setIsSynced(false);
         return;
       }
 
       setIsLoading(true);
       
       const { data, error } = await supabase
         .from('user_watchlists')
         .select('location_id, name, flag, position')
         .eq('user_id', user.id)
         .order('position', { ascending: true });
 
       if (error) {
         console.error('Error loading watchlist:', error);
         setIsLoading(false);
         return;
       }
 
       if (data && data.length > 0) {
         const locations: WatchLocation[] = data.map((row: WatchlistDbRow) => ({
           id: row.location_id,
           name: row.name,
           flag: row.flag,
           ...getDefaultAQIData(),
         }));
         
         skipNextSave.current = true;
         setWatchLocations(locations);
         setIsSynced(true);
       } else {
         await saveWatchlistToDb(defaultLocations, user.id);
         setIsSynced(true);
       }
       
       setIsLoading(false);
     };
 
     loadWatchlist();
   }, [user]);
 
   // Save watchlist to database when it changes (debounced)
   useEffect(() => {
     if (isInitialMount.current) {
       isInitialMount.current = false;
       return;
     }
 
     if (skipNextSave.current) {
       skipNextSave.current = false;
       return;
     }
 
     if (!user || isLoading) return;
 
     const saveTimeout = setTimeout(() => {
       saveWatchlistToDb(watchLocations, user.id);
     }, 500);
 
     return () => clearTimeout(saveTimeout);
   }, [watchLocations, user, isLoading]);
 
   const saveWatchlistToDb = async (locations: WatchLocation[], userId: string) => {
     const { error: deleteError } = await supabase
       .from('user_watchlists')
       .delete()
       .eq('user_id', userId);
 
     if (deleteError) {
       console.error('Error clearing watchlist:', deleteError);
       return;
     }
 
     if (locations.length === 0) return;
 
     const rows = locations.map((loc, index) => ({
       user_id: userId,
       location_id: loc.id,
       name: loc.name,
       flag: loc.flag,
       position: index,
     }));
 
     const { error: insertError } = await supabase
       .from('user_watchlists')
       .insert(rows);
 
     if (insertError) {
       console.error('Error saving watchlist:', insertError);
     }
   };
 
  // Check AQI thresholds on initial load and when watchlist changes
  useEffect(() => {
    const citiesToCheck = watchLocations.map(loc => ({
      id: loc.id,
      name: loc.name,
      aqi: loc.aqi,
    }));
    checkAQIThresholds(citiesToCheck);
  }, [watchLocations, checkAQIThresholds]);

  const addLocation = useCallback((location: WatchLocation) => {
    setWatchLocations(prev => {
      if (prev.some(loc => loc.name.toLowerCase() === location.name.toLowerCase())) {
        return prev;
      }
      return [...prev, location];
    });
    
    // Add info notification when city is added
    addNotification({
      type: 'info',
      title: `📍 ${location.name} added`,
      message: `Now tracking air quality for ${location.name}. Current AQI: ${location.aqi}`,
      cityName: location.name,
      aqi: location.aqi,
    });
  }, [addNotification]);

  const removeLocation = useCallback((id: string) => {
    setWatchLocations(prev => prev.filter(loc => loc.id !== id));
  }, []);

  const updateLocation = useCallback((id: string, updates: Partial<WatchLocation>) => {
    setWatchLocations(prev => 
      prev.map(loc => loc.id === id ? { ...loc, ...updates } : loc)
    );
  }, []);

  const reorderLocations = useCallback((activeId: string, overId: string) => {
    setWatchLocations(prev => {
      const oldIndex = prev.findIndex(loc => loc.id === activeId);
      const newIndex = prev.findIndex(loc => loc.id === overId);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  }, []);

  return (
    <WatchlistContext.Provider value={{
      watchLocations,
       isLoading,
       isSynced,
      addLocation,
      removeLocation,
      updateLocation,
      reorderLocations,
    }}>
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};
