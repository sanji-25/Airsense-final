import { Search, MapPin, Loader2, Navigation, Wind } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useCitySearch, CitySearchResult } from '@/hooks/useCitySearch';

interface SearchBarProps {
  onSearch?: (query: string) => void;
}

const getAqiColor = (aqi: number | null): string => {
  if (aqi === null) return 'text-muted-foreground';
  if (aqi <= 50) return 'text-aqi-good';
  if (aqi <= 100) return 'text-aqi-moderate';
  if (aqi <= 150) return 'text-aqi-unhealthy-sensitive';
  if (aqi <= 200) return 'text-aqi-unhealthy';
  if (aqi <= 300) return 'text-aqi-very-unhealthy';
  return 'text-aqi-hazardous';
};

const getAqiBg = (aqi: number | null): string => {
  if (aqi === null) return 'bg-muted';
  if (aqi <= 50) return 'bg-aqi-good/20';
  if (aqi <= 100) return 'bg-aqi-moderate/20';
  if (aqi <= 150) return 'bg-aqi-unhealthy-sensitive/20';
  if (aqi <= 200) return 'bg-aqi-unhealthy/20';
  if (aqi <= 300) return 'bg-aqi-very-unhealthy/20';
  return 'bg-aqi-hazardous/20';
};

const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const { results, loading, searchCities, clearResults } = useCitySearch();

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.trim().length >= 2) {
      debounceRef.current = setTimeout(() => {
        searchCities(query);
      }, 300);
    } else {
      clearResults();
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, searchCities, clearResults]);

  // Show dropdown when we have results
  useEffect(() => {
    setShowDropdown(results.length > 0 && isFocused);
  }, [results, isFocused]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = useCallback((city: CitySearchResult) => {
    // Extract clean city name (often format is "City, Country" or "Station Name, City")
    const cityName = city.name.split(',')[0].trim();
    setQuery(cityName);
    setShowDropdown(false);
    clearResults();
    onSearch?.(cityName);
  }, [onSearch, clearResults]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowDropdown(false);
      clearResults();
      onSearch?.(query.trim());
    }
  };

  const handleLocate = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // For now just search "here" - in a full implementation you'd reverse geocode
          setQuery('Current Location');
          onSearch?.('here');
          setIsLocating(false);
        },
        () => {
          setIsLocating(false);
        },
        { timeout: 5000 }
      );
    } else {
      setIsLocating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowDropdown(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative w-full max-w-md">
      <form onSubmit={handleSubmit} className="relative group">
        <div 
          className={`glass-card flex items-center gap-3 px-4 py-3 transition-all duration-500 ${
            isFocused 
              ? 'ring-2 ring-primary/50 shadow-lg shadow-primary/10 scale-[1.02]' 
              : 'hover:shadow-md'
          }`}
        >
          <div className="relative">
            {loading || isLocating ? (
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            ) : (
              <Search 
                className={`w-5 h-5 transition-all duration-300 ${
                  isFocused ? 'text-primary scale-110' : 'text-muted-foreground'
                }`} 
              />
            )}
          </div>
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyDown={handleKeyDown}
            placeholder="Search city or station..."
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground transition-all duration-300"
            autoComplete="off"
          />
          
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleLocate}
              className="p-2 rounded-lg hover:bg-primary/20 transition-all duration-300 hover:scale-110 group/btn"
              title="Use current location"
            >
              <Navigation className="w-4 h-4 text-primary transition-transform duration-300 group-hover/btn:rotate-45" />
            </button>
            <button
              type="submit"
              className="p-2 rounded-lg hover:bg-secondary/50 transition-all duration-300 hover:scale-110"
              title="Search"
            >
              <MapPin className="w-4 h-4 text-primary" />
            </button>
          </div>
        </div>
        
        {/* Animated underline */}
        <div 
          className={`absolute bottom-0 left-1/2 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent transition-all duration-500 ${
            isFocused ? 'w-full -translate-x-1/2 opacity-100' : 'w-0 -translate-x-1/2 opacity-0'
          }`}
        />
      </form>

      {/* Autocomplete Dropdown */}
      {showDropdown && (
        <div 
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-2 bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden z-50 animate-[fadeInUp_0.2s_ease-out]"
        >
          <div className="p-2 max-h-80 overflow-y-auto scrollbar-thin">
            {results.map((city) => (
              <button
                key={city.uid}
                onClick={() => handleSelectCity(city)}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-all duration-200 text-left group"
              >
                <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{city.name}</p>
                </div>
                {city.aqi !== null && (
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg ${getAqiBg(city.aqi)}`}>
                    <Wind className={`w-3 h-3 ${getAqiColor(city.aqi)}`} />
                    <span className={`text-xs font-semibold ${getAqiColor(city.aqi)}`}>
                      {city.aqi}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
          
          {results.length > 0 && (
            <div className="px-3 py-2 border-t border-border/30 bg-secondary/20">
              <p className="text-xs text-muted-foreground text-center">
                Select a station for accurate AQI data
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
