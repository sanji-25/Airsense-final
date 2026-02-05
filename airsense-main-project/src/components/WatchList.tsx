import { useState } from 'react';
import { Cloud, Plus, Calendar, MapPin, Wind, Thermometer, ExternalLink, Search, X, Loader2, Trash2, GripVertical } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useCitySearch } from '@/hooks/useCitySearch';
import { useToast } from '@/hooks/use-toast';
import { useWatchlist, WatchLocation } from '@/contexts/WatchlistContext';

const getAQILabel = (aqi: number) => {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return { bg: 'bg-aqi-good/20', text: 'text-aqi-good', border: 'border-aqi-good/30' };
  if (aqi <= 100) return { bg: 'bg-aqi-moderate/20', text: 'text-aqi-moderate', border: 'border-aqi-moderate/30' };
  if (aqi <= 150) return { bg: 'bg-aqi-unhealthy-sensitive/20', text: 'text-aqi-unhealthy-sensitive', border: 'border-aqi-unhealthy-sensitive/30' };
  if (aqi <= 200) return { bg: 'bg-aqi-unhealthy/20', text: 'text-aqi-unhealthy', border: 'border-aqi-unhealthy/30' };
  return { bg: 'bg-aqi-very-unhealthy/20', text: 'text-aqi-very-unhealthy', border: 'border-aqi-very-unhealthy/30' };
};

const getAQIBadgeColor = (aqi: number) => {
  if (aqi <= 50) return 'bg-aqi-good';
  if (aqi <= 100) return 'bg-aqi-moderate';
  if (aqi <= 150) return 'bg-aqi-unhealthy-sensitive';
  if (aqi <= 200) return 'bg-aqi-unhealthy';
  return 'bg-aqi-very-unhealthy';
};

const weatherEmojis = ['☀️', '⛅', '🌤️', '🌥️', '🌧️', '🌦️'];
const getRandomWeather = () => weatherEmojis[Math.floor(Math.random() * weatherEmojis.length)];

interface WatchListProps {
  onLocationSelect?: (location: string) => void;
  currentLocation?: string;
}

// Sortable row component
interface SortableRowProps {
  location: WatchLocation;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: (e: React.MouseEvent) => void;
  isOver?: boolean;
  isDragActive?: boolean;
}

const SortableRow = ({ location, isSelected, onSelect, onRemove, isOver, isDragActive }: SortableRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: location.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.4 : 1,
  };

  const colors = getAQIColor(location.aqi);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`w-full rounded-lg transition-all duration-200 px-2 sm:px-3 py-2.5 group relative ${
        isDragging
          ? 'bg-primary/10 border border-primary/30 shadow-xl scale-[1.02]'
          : isOver
          ? 'bg-primary/5 border-t-2 border-t-primary'
          : isSelected
            ? 'bg-primary/10 border border-primary/30'
            : 'hover:bg-secondary/30 border border-transparent hover:border-border/50'
      }`}
    >
      {/* Drop indicator line */}
      {isOver && !isDragging && (
        <div className="absolute -top-0.5 left-0 right-0 h-0.5 bg-primary rounded-full animate-pulse" />
      )}
      {/* Mobile layout */}
      <div className="md:hidden flex items-center justify-between gap-2">
        <button
          {...attributes}
          {...listeners}
          className="p-1 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors cursor-grab active:cursor-grabbing touch-none"
          aria-label="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <div
          onClick={onSelect}
          className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
        >
          <span className="text-base flex-shrink-0">{location.flag}</span>
          <span className={`truncate font-medium text-sm ${isSelected ? 'text-primary' : 'text-foreground'}`}>
            {location.name}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${colors.bg} border ${colors.border}`}>
            <span className={`w-5 h-5 rounded-full ${getAQIBadgeColor(location.aqi)} flex items-center justify-center text-[9px] font-bold text-background`}>
              {location.aqi}
            </span>
            <span className={`text-[10px] font-medium ${colors.text} hidden xs:inline`}>
              {location.label.split(' ')[0]}
            </span>
          </div>
          <button
            onClick={onRemove}
            className="p-1.5 rounded-md hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Desktop layout */}
       {/* Desktop layout - simplified flex */}
       <div className="hidden md:flex items-center gap-2 text-sm">
         {/* Drag handle */}
         <button
           {...attributes}
           {...listeners}
           className="p-1 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors cursor-grab active:cursor-grabbing flex-shrink-0"
           aria-label="Drag to reorder"
         >
           <GripVertical className="w-4 h-4" />
         </button>
 
         {/* Location */}
         <div
           onClick={onSelect}
           className="flex items-center gap-2 cursor-pointer min-w-0 flex-1"
         >
           <span className="text-base flex-shrink-0">{location.flag}</span>
           <span className={`truncate font-medium text-xs ${isSelected ? 'text-primary' : 'text-foreground'}`}>
             {location.name}
           </span>
           {isSelected && (
             <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse flex-shrink-0" />
           )}
         </div>
 
         {/* AQI Badge */}
         <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${colors.bg} border ${colors.border} flex-shrink-0`}>
           <span className={`w-5 h-5 rounded-full ${getAQIBadgeColor(location.aqi)} flex items-center justify-center text-[9px] font-bold text-background`}>
             {location.aqi}
           </span>
           <span className={`text-[10px] font-medium ${colors.text}`}>
             {location.label.split(' ')[0]}
           </span>
         </div>
 
         {/* Temperature */}
         <div className="flex-shrink-0 text-xs hidden lg:block">
           <span className="text-foreground font-medium">{location.temp.high}°</span>
           <span className="text-muted-foreground">/</span>
           <span className="text-muted-foreground">{location.temp.low}°</span>
         </div>
 
         {/* Remove button */}
         <button
           onClick={onRemove}
           className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all flex-shrink-0"
           title="Remove from watchlist"
         >
           <Trash2 className="w-3.5 h-3.5" />
         </button>
       </div>
     </div>
  );
};

// Drag overlay preview component
interface DragPreviewProps {
  location: WatchLocation;
}

const DragPreview = ({ location }: DragPreviewProps) => {
  const colors = getAQIColor(location.aqi);
  
  return (
    <div className="w-full rounded-lg px-3 py-2.5 bg-card/95 backdrop-blur-xl border-2 border-primary shadow-2xl shadow-primary/20 animate-[scale-in_0.15s_ease-out]">
      <div className="flex items-center gap-3">
        <div className="p-1 rounded-md bg-primary/20 text-primary">
          <GripVertical className="w-4 h-4" />
        </div>
        <span className="text-base">{location.flag}</span>
        <span className="font-medium text-foreground">{location.name}</span>
        <div className={`ml-auto flex items-center gap-1.5 px-2 py-1 rounded-full ${colors.bg} border ${colors.border}`}>
          <span className={`w-5 h-5 rounded-full ${getAQIBadgeColor(location.aqi)} flex items-center justify-center text-[9px] font-bold text-background`}>
            {location.aqi}
          </span>
          <span className={`text-[10px] font-medium ${colors.text}`}>
            {location.label.split(' ')[0]}
          </span>
        </div>
      </div>
    </div>
  );
};

const WatchList = ({ onLocationSelect, currentLocation }: WatchListProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { results, loading, error, searchCities, clearResults } = useCitySearch();
  const { toast } = useToast();
  const { watchLocations, addLocation, removeLocation, reorderLocations } = useWatchlist();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeLocation = activeId ? watchLocations.find(loc => loc.id === activeId) : null;

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric' 
  });

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.length >= 2) {
      searchCities(value);
    } else {
      clearResults();
    }
  };

  const handleAddCity = (city: { uid: number; name: string; aqi: number | null }) => {
    // Check if city already exists
    if (watchLocations.some(loc => loc.name.toLowerCase() === city.name.toLowerCase())) {
      toast({
        title: "City already in watchlist",
        description: `${city.name} is already being tracked.`,
        variant: "destructive",
      });
      return;
    }

    const aqi = city.aqi ?? Math.floor(Math.random() * 200) + 20;
    const newLocation: WatchLocation = {
      id: `city-${city.uid}`,
      name: city.name,
      flag: '🌍',
      aqi: aqi,
      label: getAQILabel(aqi),
      weather: getRandomWeather(),
      temp: { high: Math.floor(Math.random() * 20) + 15, low: Math.floor(Math.random() * 10) + 5 },
      wind: Math.round((Math.random() * 25 + 5) * 10) / 10,
    };

    addLocation(newLocation);
    setIsDialogOpen(false);
    setSearchQuery('');
    clearResults();
    
    toast({
      title: "City added",
      description: `${city.name} has been added to your watchlist.`,
    });
  };

  const handleRemoveCity = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeLocation(id);
    toast({
      title: "City removed",
      description: `${name} has been removed from your watchlist.`,
    });
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSearchQuery('');
    clearResults();
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setOverId(null);
    
    if (over && active.id !== over.id) {
      reorderLocations(active.id as string, over.id as string);
      toast({
        title: "Watchlist reordered",
        description: "Your city order has been updated.",
      });
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    setOverId(event.over?.id as string | null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setOverId(null);
  };

  return (
    <div className="dashboard-card p-4 h-full min-h-[340px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Global Watchlist</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => open ? setIsDialogOpen(true) : handleDialogClose()}>
            <DialogTrigger asChild>
              <button className="flex items-center gap-1 px-2 py-1 text-xs bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-colors">
                <Plus className="w-3 h-3" />
                Add
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Add City to Watchlist
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search for a city..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-10 pr-10"
                    autoFocus
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => { setSearchQuery(''); clearResults(); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {loading && (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                )}

                {error && (
                  <div className="text-center py-4 text-sm text-destructive">
                    {error}
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <div className="max-h-64 overflow-y-auto space-y-1 scrollbar-thin">
                    {results.map((city) => {
                      const isAdded = watchLocations.some(loc => loc.name.toLowerCase() === city.name.toLowerCase());
                      const colors = city.aqi ? getAQIColor(city.aqi) : null;
                      
                      return (
                        <button
                          key={city.uid}
                          onClick={() => !isAdded && handleAddCity(city)}
                          disabled={isAdded}
                          className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                            isAdded 
                              ? 'bg-muted/50 cursor-not-allowed opacity-60' 
                              : 'hover:bg-secondary/50 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-lg">🌍</span>
                            <span className="font-medium text-foreground">{city.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {city.aqi && colors && (
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
                                AQI {city.aqi}
                              </span>
                            )}
                            {isAdded ? (
                              <span className="text-xs text-muted-foreground">Added</span>
                            ) : (
                              <Plus className="w-4 h-4 text-primary" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {!loading && searchQuery.length >= 2 && results.length === 0 && !error && (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No cities found for "{searchQuery}"
                  </div>
                )}

                {!loading && searchQuery.length < 2 && (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    Type at least 2 characters to search
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Table header - hidden on mobile, shown on md+ */}
      <div className="hidden md:flex gap-2 text-[10px] text-muted-foreground pb-2 border-b border-border/30 font-medium items-center">
        <div className="w-7 flex-shrink-0" />
        <div className="flex-1 flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          Location
        </div>
        <div className="flex-shrink-0 w-20">AQI</div>
        <div className="flex-shrink-0 hidden lg:flex items-center gap-1 w-14">
          <Thermometer className="w-3 h-3" />
          Temp
        </div>
        <div className="w-7 flex-shrink-0" />
      </div>

      {/* Table body */}
      <div className="flex-1 min-h-0 space-y-0.5 mt-2 overflow-y-auto scrollbar-thin">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext
            items={watchLocations.map(loc => loc.id)}
            strategy={verticalListSortingStrategy}
          >
            {watchLocations.map((location) => (
              <SortableRow
                key={location.id}
                location={location}
                isSelected={currentLocation === location.name}
                onSelect={() => onLocationSelect?.(location.name)}
                onRemove={(e) => handleRemoveCity(location.id, location.name, e)}
                isOver={overId === location.id && activeId !== location.id}
                isDragActive={!!activeId}
              />
            ))}
          </SortableContext>
          
          {/* Drag overlay for smooth animation */}
          <DragOverlay dropAnimation={{
            duration: 250,
            easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
          }}>
            {activeLocation ? <DragPreview location={activeLocation} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Summary footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30 text-xs">
        <div className="flex items-center gap-4">
          <span className="text-muted-foreground">
            <span className="text-aqi-good font-medium">{watchLocations.filter(l => l.aqi <= 50).length}</span> Good
          </span>
          <span className="text-muted-foreground">
            <span className="text-aqi-moderate font-medium">{watchLocations.filter(l => l.aqi > 50 && l.aqi <= 100).length}</span> Moderate
          </span>
          <span className="text-muted-foreground">
            <span className="text-aqi-unhealthy font-medium">{watchLocations.filter(l => l.aqi > 100).length}</span> Unhealthy
          </span>
        </div>
        <span className="text-muted-foreground">
          {watchLocations.length} locations
        </span>
      </div>
    </div>
  );
};

export default WatchList;
