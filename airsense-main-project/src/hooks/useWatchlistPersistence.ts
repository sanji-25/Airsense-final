 import { useEffect, useCallback } from 'react';
 import { supabase } from '@/integrations/supabase/client';
 import { useAuth } from './useAuth';
 import type { WatchLocation } from '@/contexts/WatchlistContext';
 
 interface WatchlistRow {
   id: string;
   location_id: string;
   name: string;
   flag: string;
   position: number;
 }
 
 export const useWatchlistPersistence = () => {
   const { user, isAuthenticated } = useAuth();
 
   const loadWatchlist = useCallback(async (): Promise<WatchlistRow[] | null> => {
     if (!isAuthenticated || !user) return null;
 
     const { data, error } = await supabase
       .from('user_watchlists')
       .select('id, location_id, name, flag, position')
       .eq('user_id', user.id)
       .order('position', { ascending: true });
 
     if (error) {
       console.error('Error loading watchlist:', error);
       return null;
     }
 
     return data;
   }, [isAuthenticated, user]);
 
   const saveWatchlist = useCallback(async (locations: WatchLocation[]): Promise<boolean> => {
     if (!isAuthenticated || !user) return false;
 
     // Delete existing watchlist items for user
     const { error: deleteError } = await supabase
       .from('user_watchlists')
       .delete()
       .eq('user_id', user.id);
 
     if (deleteError) {
       console.error('Error clearing watchlist:', deleteError);
       return false;
     }
 
     if (locations.length === 0) return true;
 
     // Insert new items with positions
     const rows = locations.map((loc, index) => ({
       user_id: user.id,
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
       return false;
     }
 
     return true;
   }, [isAuthenticated, user]);
 
   const addToWatchlist = useCallback(async (location: WatchLocation, position: number): Promise<boolean> => {
     if (!isAuthenticated || !user) return false;
 
     const { error } = await supabase
       .from('user_watchlists')
       .insert({
         user_id: user.id,
         location_id: location.id,
         name: location.name,
         flag: location.flag,
         position,
       });
 
     if (error) {
       console.error('Error adding to watchlist:', error);
       return false;
     }
 
     return true;
   }, [isAuthenticated, user]);
 
   const removeFromWatchlist = useCallback(async (locationId: string): Promise<boolean> => {
     if (!isAuthenticated || !user) return false;
 
     const { error } = await supabase
       .from('user_watchlists')
       .delete()
       .eq('user_id', user.id)
       .eq('location_id', locationId);
 
     if (error) {
       console.error('Error removing from watchlist:', error);
       return false;
     }
 
     return true;
   }, [isAuthenticated, user]);
 
   const updatePositions = useCallback(async (locations: WatchLocation[]): Promise<boolean> => {
     if (!isAuthenticated || !user) return false;
 
     // Update all positions in a batch by replacing all items
     return saveWatchlist(locations);
   }, [isAuthenticated, user, saveWatchlist]);
 
   return {
     loadWatchlist,
     saveWatchlist,
     addToWatchlist,
     removeFromWatchlist,
     updatePositions,
     isAuthenticated,
   };
 };