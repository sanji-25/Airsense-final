import { useEffect, useRef, useState, useCallback } from 'react';
 import { Search, MapPin, Loader2, Navigation, X, Layers, Wind, Factory, Trees, Car, Flame, CircleDot } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import type { Map as LeafletMap } from 'leaflet';
import { toast } from 'sonner';

interface AQILocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
}

interface SearchResult {
  display_name: string;
  lat: string;
  lon: string;
}

// Mock data for different cities
const cityAQIData: Record<string, AQILocation[]> = {
  'San Francisco': [
    { id: '1', name: 'Downtown', lat: 37.7749, lng: -122.4194, aqi: 72 },
    { id: '2', name: 'Mission', lat: 37.7599, lng: -122.4148, aqi: 110 },
    { id: '3', name: 'Marina', lat: 37.8015, lng: -122.4367, aqi: 45 },
    { id: '4', name: 'Castro', lat: 37.7609, lng: -122.4350, aqi: 65 },
    { id: '5', name: 'SOMA', lat: 37.7785, lng: -122.3950, aqi: 115 },
    { id: '6', name: 'Sunset', lat: 37.7600, lng: -122.4850, aqi: 85 },
    { id: '7', name: 'Richmond', lat: 37.7800, lng: -122.4750, aqi: 4 },
    { id: '8', name: 'Oakland', lat: 37.8044, lng: -122.2712, aqi: 125 },
  ],
  'New York': [
    { id: '1', name: 'Manhattan', lat: 40.7831, lng: -73.9712, aqi: 85 },
    { id: '2', name: 'Brooklyn', lat: 40.6782, lng: -73.9442, aqi: 92 },
    { id: '3', name: 'Queens', lat: 40.7282, lng: -73.7949, aqi: 78 },
    { id: '4', name: 'Bronx', lat: 40.8448, lng: -73.8648, aqi: 105 },
    { id: '5', name: 'Staten Island', lat: 40.5795, lng: -74.1502, aqi: 65 },
  ],
  'Los Angeles': [
    { id: '1', name: 'Downtown LA', lat: 34.0407, lng: -118.2468, aqi: 145 },
    { id: '2', name: 'Santa Monica', lat: 34.0195, lng: -118.4912, aqi: 72 },
    { id: '3', name: 'Hollywood', lat: 34.0928, lng: -118.3287, aqi: 118 },
    { id: '4', name: 'Pasadena', lat: 34.1478, lng: -118.1445, aqi: 135 },
    { id: '5', name: 'Long Beach', lat: 33.7701, lng: -118.1937, aqi: 98 },
  ],
  'London': [
    { id: '1', name: 'Westminster', lat: 51.4975, lng: -0.1357, aqi: 62 },
    { id: '2', name: 'Camden', lat: 51.5290, lng: -0.1255, aqi: 58 },
    { id: '3', name: 'Greenwich', lat: 51.4826, lng: -0.0077, aqi: 45 },
    { id: '4', name: 'Hackney', lat: 51.5450, lng: -0.0553, aqi: 68 },
  ],
  'Paris': [
    { id: '1', name: 'Champs-Élysées', lat: 48.8698, lng: 2.3078, aqi: 75 },
    { id: '2', name: 'Montmartre', lat: 48.8867, lng: 2.3431, aqi: 68 },
    { id: '3', name: 'Le Marais', lat: 48.8566, lng: 2.3522, aqi: 82 },
    { id: '4', name: 'La Défense', lat: 48.8918, lng: 2.2362, aqi: 70 },
  ],
};

const getAQIColor = (value: number): string => {
  if (value <= 50) return '#22c55e';
  if (value <= 100) return '#eab308';
  if (value <= 150) return '#f97316';
  if (value <= 200) return '#ef4444';
  return '#a855f7';
};

const getAQILabel = (value: number): string => {
  if (value <= 50) return 'Good';
  if (value <= 100) return 'Moderate';
  if (value <= 150) return 'Unhealthy for Sensitive';
  if (value <= 200) return 'Unhealthy';
  return 'Very Unhealthy';
};

interface MapCardProps {
  onLocationChange?: (location: string) => void;
  fullHeight?: boolean;
  layerSettings?: {
    aqiHeatmap: boolean;
    pm25Concentration: boolean;
    windPatterns: boolean;
    trafficData: boolean;
    industrialZones: boolean;
    greenSpaces: boolean;
  };
}

const defaultLayerSettings = {
  aqiHeatmap: true,
  pm25Concentration: true,
  windPatterns: false,
  trafficData: false,
  industrialZones: true,
  greenSpaces: false,
};

// Industrial zones data (mock)
const industrialZones: { lat: number; lng: number; name: string; radius: number }[] = [
  { lat: 37.7585, lng: -122.3886, name: 'Potrero Industrial', radius: 800 },
  { lat: 37.7465, lng: -122.3810, name: 'Bayview Industrial', radius: 600 },
  { lat: 37.8100, lng: -122.2950, name: 'Oakland Port', radius: 1000 },
];

// Green spaces data (mock)
const greenSpaces: { lat: number; lng: number; name: string; radius: number }[] = [
  { lat: 37.7694, lng: -122.4862, name: 'Golden Gate Park', radius: 1200 },
  { lat: 37.7699, lng: -122.4661, name: 'Panhandle', radius: 400 },
  { lat: 37.8024, lng: -122.4058, name: 'Fort Mason', radius: 500 },
  { lat: 37.7534, lng: -122.4477, name: 'Glen Canyon Park', radius: 600 },
];

// Traffic hotspots (mock)
const trafficHotspots: { lat: number; lng: number; intensity: number }[] = [
  { lat: 37.7749, lng: -122.4194, intensity: 0.9 },
  { lat: 37.7849, lng: -122.4094, intensity: 0.7 },
  { lat: 37.7649, lng: -122.4294, intensity: 0.8 },
  { lat: 37.7549, lng: -122.4094, intensity: 0.6 },
  { lat: 37.7849, lng: -122.4294, intensity: 0.5 },
];
 
 // City-specific wind data with realistic patterns
 interface WindData {
   direction: number; // degrees from north (0 = N, 90 = E, 180 = S, 270 = W)
   speed: number; // km/h
   gusts?: number; // optional gusts in km/h
   description: string;
 }
 
 const cityWindData: Record<string, WindData> = {
   'San Francisco': { direction: 280, speed: 18, gusts: 28, description: 'W winds, typical bay breeze' },
   'New York': { direction: 225, speed: 12, gusts: 20, description: 'SW winds, coastal flow' },
   'Los Angeles': { direction: 240, speed: 8, description: 'WSW winds, light Santa Ana pattern' },
   'London': { direction: 200, speed: 15, gusts: 25, description: 'SSW winds, Atlantic influence' },
   'Paris': { direction: 190, speed: 10, description: 'S winds, light continental breeze' },
   'Tokyo': { direction: 135, speed: 14, gusts: 22, description: 'SE winds, maritime influence' },
   'Beijing': { direction: 315, speed: 20, gusts: 35, description: 'NW winds, seasonal monsoon' },
   'Delhi': { direction: 270, speed: 8, description: 'W winds, dry season pattern' },
   'Sydney': { direction: 45, speed: 16, gusts: 24, description: 'NE winds, sea breeze' },
   'Mumbai': { direction: 180, speed: 12, gusts: 18, description: 'S winds, monsoon pattern' },
   'Ho Chi Minh City': { direction: 180, speed: 10, description: 'S winds, tropical flow' },
 };
 
 // Generate wind points dynamically based on map center
 const generateWindPoints = (centerLat: number, centerLng: number, count: number = 8): [number, number][] => {
   const points: [number, number][] = [];
   const spread = 0.025; // Spread of wind points around center
   
   // Generate points in a grid-like pattern with some randomness
   for (let i = 0; i < count; i++) {
     const angle = (i / count) * Math.PI * 2;
     const distance = spread * (0.5 + Math.random() * 0.5);
     const lat = centerLat + distance * Math.cos(angle);
     const lng = centerLng + distance * Math.sin(angle) * 1.3; // Adjust for longitude scaling
     points.push([lat, lng]);
   }
   
   // Add center point
   points.push([centerLat, centerLng]);
   
   return points;
 };
 
 // Helper function to get wind direction label
 const getWindDirectionLabel = (degrees: number): string => {
   const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
   const index = Math.round(degrees / 22.5) % 16;
   return `${directions[index]} (${Math.round(degrees)}°)`;
 };

const MapCard = ({ onLocationChange, fullHeight = false, layerSettings = defaultLayerSettings }: MapCardProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [currentCity, setCurrentCity] = useState('San Francisco');
  const [locations, setLocations] = useState<AQILocation[]>(cityAQIData['San Francisco']);
  const [selectedMarker, setSelectedMarker] = useState<AQILocation | null>(null);
  
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const popupRef = useRef<L.Popup | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heatmapLayerRef = useRef<L.CircleMarker[]>([]);
  const industrialLayerRef = useRef<L.Circle[]>([]);
  const greenSpaceLayerRef = useRef<L.Circle[]>([]);
  const trafficLayerRef = useRef<L.CircleMarker[]>([]);
  const windLayerRef = useRef<L.Polyline[]>([]);

  // Reverse geocode to get city name from coordinates
  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      // Try to get city, town, or village name
      const cityName = data.address?.city || data.address?.town || data.address?.village || data.address?.municipality || 'Your Location';
      return cityName;
    } catch {
      return 'Your Location';
    }
  };

  // Generate AQI locations around a point
  const generateLocationsAroundPoint = (lat: number, lng: number): AQILocation[] => {
    return [
      { id: '1', name: 'Center', lat, lng, aqi: Math.floor(Math.random() * 150) + 20 },
      { id: '2', name: 'North', lat: lat + 0.015, lng, aqi: Math.floor(Math.random() * 150) + 20 },
      { id: '3', name: 'South', lat: lat - 0.015, lng, aqi: Math.floor(Math.random() * 150) + 20 },
      { id: '4', name: 'East', lat, lng: lng + 0.02, aqi: Math.floor(Math.random() * 150) + 20 },
      { id: '5', name: 'West', lat, lng: lng - 0.02, aqi: Math.floor(Math.random() * 150) + 20 },
      { id: '6', name: 'Northeast', lat: lat + 0.01, lng: lng + 0.015, aqi: Math.floor(Math.random() * 150) + 20 },
      { id: '7', name: 'Southwest', lat: lat - 0.01, lng: lng - 0.015, aqi: Math.floor(Math.random() * 150) + 20 },
    ];
  };

  // Handle geolocation
  const handleGeolocation = useCallback(async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        
        // Get city name from coordinates
        const cityName = await reverseGeocode(lat, lng);
        
        // Check if we have mock data for this city
        let newLocations: AQILocation[];
        if (cityAQIData[cityName]) {
          newLocations = cityAQIData[cityName];
        } else {
          newLocations = generateLocationsAroundPoint(lat, lng);
        }

        setCurrentCity(cityName);
        setLocations(newLocations);
        setSelectedMarker(null);

        // Pan map to user location
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 13, { animate: true });
          
          // Add user location marker
          if (userMarkerRef.current) {
            userMarkerRef.current.remove();
          }
          
          const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: `
              <div style="
                width: 20px;
                height: 20px;
                background: hsl(168, 84%, 45%);
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 0 10px rgba(45, 212, 191, 0.5), 0 0 20px rgba(45, 212, 191, 0.3);
              "></div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          });
          
          userMarkerRef.current = L.marker([lat, lng], { icon: userIcon })
            .addTo(mapRef.current)
            .bindPopup('Your Location');
        }

        // Notify parent component
        onLocationChange?.(cityName);
        toast.success(`Location set to ${cityName}`);
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error('Location permission denied. Please enable location access.');
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error('Location information unavailable.');
            break;
          case error.TIMEOUT:
            toast.error('Location request timed out.');
            break;
          default:
            toast.error('Unable to get your location.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [onLocationChange]);

  // Search for locations using Nominatim API
  const searchLocations = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      const data = await response.json();
      setSearchResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchLocations(value);
    }, 300);
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
  };

  // Handle location selection
  const handleSelectLocation = (result: SearchResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const cityName = result.display_name.split(',')[0];

    // Remove user marker if exists
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    // Check if we have mock data for this city, otherwise generate random AQI
    let newLocations: AQILocation[];
    if (cityAQIData[cityName]) {
      newLocations = cityAQIData[cityName];
    } else {
      newLocations = generateLocationsAroundPoint(lat, lng);
    }

    setCurrentCity(cityName);
    setLocations(newLocations);
    setSearchQuery('');
    setShowResults(false);
    setSelectedMarker(null);

    // Pan map to new location
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 12, { animate: true });
    }

    // Notify parent component
    onLocationChange?.(cityName);
    toast.success(`Location changed to ${cityName}`);
  };

  // Update layer visibility based on settings
  const updateLayers = useCallback(() => {
    if (!mapRef.current) return;

    // Clear existing layer elements
    heatmapLayerRef.current.forEach(m => m.remove());
    heatmapLayerRef.current = [];
    industrialLayerRef.current.forEach(m => m.remove());
    industrialLayerRef.current = [];
    greenSpaceLayerRef.current.forEach(m => m.remove());
    greenSpaceLayerRef.current = [];
    trafficLayerRef.current.forEach(m => m.remove());
    trafficLayerRef.current = [];
    windLayerRef.current.forEach(m => m.remove());
    windLayerRef.current = [];

    // AQI Heatmap layer (gradient circles around AQI markers)
    if (layerSettings.aqiHeatmap) {
      locations.forEach((location) => {
        const color = getAQIColor(location.aqi);
        // Add larger, semi-transparent heatmap circles
        const heatCircle = L.circleMarker([location.lat, location.lng], {
          radius: 40,
          color: 'transparent',
          fillColor: color,
          fillOpacity: 0.2,
        }).addTo(mapRef.current!);
        heatmapLayerRef.current.push(heatCircle);

        const heatCircle2 = L.circleMarker([location.lat, location.lng], {
          radius: 60,
          color: 'transparent',
          fillColor: color,
          fillOpacity: 0.1,
        }).addTo(mapRef.current!);
        heatmapLayerRef.current.push(heatCircle2);
      });
    }

    // Industrial zones layer
    if (layerSettings.industrialZones) {
      industrialZones.forEach((zone) => {
        const circle = L.circle([zone.lat, zone.lng], {
          radius: zone.radius,
          color: '#f97316',
          weight: 2,
          fillColor: '#f97316',
          fillOpacity: 0.15,
          dashArray: '5, 5',
        }).addTo(mapRef.current!);
        circle.bindTooltip(zone.name, { direction: 'top', className: 'layer-tooltip' });
        industrialLayerRef.current.push(circle);
      });
    }

    // Green spaces layer
    if (layerSettings.greenSpaces) {
      greenSpaces.forEach((space) => {
        const circle = L.circle([space.lat, space.lng], {
          radius: space.radius,
          color: '#22c55e',
          weight: 2,
          fillColor: '#22c55e',
          fillOpacity: 0.2,
          dashArray: '3, 3',
        }).addTo(mapRef.current!);
        circle.bindTooltip(space.name, { direction: 'top', className: 'layer-tooltip' });
        greenSpaceLayerRef.current.push(circle);
      });
    }

    // Traffic data layer
    if (layerSettings.trafficData) {
      trafficHotspots.forEach((hotspot) => {
        const circle = L.circleMarker([hotspot.lat, hotspot.lng], {
          radius: 25 * hotspot.intensity,
          color: '#ef4444',
          weight: 1,
          fillColor: '#ef4444',
          fillOpacity: 0.3 * hotspot.intensity,
        }).addTo(mapRef.current!);
        trafficLayerRef.current.push(circle);
      });
    }

    // Wind patterns layer
    if (layerSettings.windPatterns) {
       // Get wind data for current city or use default
       const windData = cityWindData[currentCity] || { 
         direction: 180 + Math.random() * 90, 
         speed: 8 + Math.random() * 12, 
         description: 'Variable winds' 
       };
       
       const { direction: windDirection, speed: windSpeed, gusts } = windData;
       const baseArrowLength = 0.006 * (windSpeed / 10);
       
       // Calculate map center from current locations
       const centerLat = locations.length > 0 
         ? locations.reduce((sum, loc) => sum + loc.lat, 0) / locations.length 
         : 37.7749;
       const centerLng = locations.length > 0 
         ? locations.reduce((sum, loc) => sum + loc.lng, 0) / locations.length 
         : -122.4194;
       
       // Generate wind points around the current map center
       const windPoints = generateWindPoints(centerLat, centerLng, 10);
 
       // Add wind info tooltip HTML
       const windInfoHtml = `
         <div style="
           background: rgba(30, 41, 59, 0.95);
           padding: 8px 12px;
           border-radius: 8px;
           border: 1px solid rgba(96, 165, 250, 0.4);
           color: white;
           font-size: 11px;
           box-shadow: 0 4px 12px rgba(0,0,0,0.3);
         ">
           <div style="font-weight: 600; color: #60a5fa; margin-bottom: 4px;">
             🌬️ Wind: ${windSpeed} km/h ${gusts ? `(gusts ${gusts} km/h)` : ''}
           </div>
           <div style="color: #94a3b8;">
             Direction: ${getWindDirectionLabel(windDirection)}
           </div>
           <div style="color: #64748b; font-size: 10px; margin-top: 2px;">
             ${windData.description}
           </div>
         </div>
       `;
 
       windPoints.forEach(([lat, lng], index) => {
         // Add slight variation to wind direction for realism
         const dirVariation = (Math.random() - 0.5) * 15;
         const actualDirection = windDirection + dirVariation;
         const radians = (actualDirection * Math.PI) / 180;
         
         // Vary arrow length slightly based on gusts
         const gustFactor = gusts ? 1 + (Math.random() * 0.3 * (gusts - windSpeed) / windSpeed) : 1;
         const arrowLength = baseArrowLength * gustFactor;
         
         const endLat = lat + arrowLength * Math.cos(radians);
         const endLng = lng + arrowLength * Math.sin(radians);
         
         // Calculate color based on wind speed (blue to cyan gradient)
         const speedIntensity = Math.min(windSpeed / 30, 1);
         const arrowColor = gusts && Math.random() > 0.7 
           ? '#22d3d1' // Cyan for gust arrows
           : `rgba(96, 165, 250, ${0.5 + speedIntensity * 0.5})`;
         
         // Main wind line with varying weight based on speed
         const lineWeight = 2 + (windSpeed / 20);
         const line = L.polyline([[lat, lng], [endLat, endLng]], {
           color: arrowColor,
           weight: lineWeight,
           opacity: 0.8,
           lineCap: 'round',
         }).addTo(mapRef.current!);
         
         // Add tooltip to center wind arrow
         if (index === windPoints.length - 1) {
           line.bindTooltip(windInfoHtml, { 
             direction: 'top', 
             offset: [0, -10],
             className: 'wind-tooltip',
             permanent: false,
           });
         }
         windLayerRef.current.push(line);
 
         // Arrow head with better proportions
         const arrowAngle1 = radians + (Math.PI * 0.75);
         const arrowAngle2 = radians - (Math.PI * 0.75);
         const arrowLen = arrowLength * 0.4;
         
         const arrow1 = L.polyline([
           [endLat, endLng],
           [endLat + arrowLen * Math.cos(arrowAngle1), endLng + arrowLen * Math.sin(arrowAngle1)]
         ], {
           color: arrowColor,
           weight: lineWeight,
           opacity: 0.8,
           lineCap: 'round',
         }).addTo(mapRef.current!);
         windLayerRef.current.push(arrow1);
 
         const arrow2 = L.polyline([
           [endLat, endLng],
           [endLat + arrowLen * Math.cos(arrowAngle2), endLng + arrowLen * Math.sin(arrowAngle2)]
         ], {
           color: arrowColor,
           weight: lineWeight,
           opacity: 0.8,
           lineCap: 'round',
         }).addTo(mapRef.current!);
         windLayerRef.current.push(arrow2);
       });
    }
   }, [locations, layerSettings, currentCity]);

  // Update layers when settings change
  useEffect(() => {
    updateLayers();
  }, [updateLayers]);

  // Update markers when locations change
  const updateMarkers = useCallback(() => {
    if (!mapRef.current) return;

    // Remove old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add new markers only if PM2.5 concentration layer is enabled
    if (layerSettings.pm25Concentration) {
      locations.forEach((location) => {
        const color = getAQIColor(location.aqi);
        const marker = L.circleMarker([location.lat, location.lng], {
          radius: 18,
          color,
          weight: 2,
          fillColor: color,
          fillOpacity: 0.85,
        }).addTo(mapRef.current!);

        // Permanent tooltip with AQI value
        marker.bindTooltip(String(location.aqi), {
          permanent: true,
          direction: 'center',
          className: 'aqi-marker-tooltip',
          opacity: 1,
        });

        // Click handler for popup details
        marker.on('click', () => {
          setSelectedMarker(location);
          
          if (popupRef.current) {
            popupRef.current.remove();
          }

          const popupContent = `
            <div style="padding: 8px; min-width: 150px;">
              <h4 style="margin: 0 0 8px 0; font-weight: 600; color: #fff;">${location.name}</h4>
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: ${color}; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #000;">
                  ${location.aqi}
                </div>
                <span style="color: ${color}; font-size: 12px;">${getAQILabel(location.aqi)}</span>
              </div>
              <p style="margin: 0; font-size: 11px; color: #888;">
                Lat: ${location.lat.toFixed(4)}, Lng: ${location.lng.toFixed(4)}
              </p>
            </div>
          `;

          popupRef.current = L.popup({
            closeButton: true,
            className: 'aqi-popup',
          })
            .setLatLng([location.lat, location.lng])
            .setContent(popupContent)
            .openOn(mapRef.current!);
        });

        markersRef.current.push(marker);
      });
    }
  }, [locations, layerSettings.pm25Concentration]);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [37.7749, -122.4194],
      zoom: 11,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    // Add zoom control to bottom right
    map.zoomControl.setPosition('bottomright');

    mapRef.current = map;

    // Ensure proper sizing
    requestAnimationFrame(() => {
      map.invalidateSize();
    });

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      markersRef.current.forEach((m) => m.remove());
      if (userMarkerRef.current) userMarkerRef.current.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers when locations change
  useEffect(() => {
    updateMarkers();
  }, [updateMarkers]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowResults(false);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="dashboard-card overflow-hidden h-full relative">
      {/* Search overlay */}
      <div className="absolute top-3 left-3 z-[1000]" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            {/* Search input */}
            <div className="flex items-center gap-2 bg-card/95 backdrop-blur-sm rounded-lg px-3 py-2 border border-border/50">
              {isSearching ? (
                <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
              ) : (
                <Search className="w-4 h-4 text-muted-foreground" />
              )}
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
                placeholder="Search city..."
                className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground w-32"
              />
              {searchQuery && (
                <button 
                  onClick={handleClearSearch}
                  className="p-0.5 hover:bg-secondary/50 rounded transition-colors"
                >
                  <X className="w-3 h-3 text-muted-foreground" />
                </button>
              )}
            </div>

            {/* Geolocation button */}
            <button
              onClick={handleGeolocation}
              disabled={isLocating}
              className="flex items-center gap-1.5 bg-primary/20 hover:bg-primary/30 backdrop-blur-sm rounded-lg px-3 py-2 border border-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Use my location"
            >
              {isLocating ? (
                <Loader2 className="w-4 h-4 text-primary animate-spin" />
              ) : (
                <Navigation className="w-4 h-4 text-primary" />
              )}
              <span className="text-xs font-medium text-primary hidden sm:block">
                {isLocating ? 'Locating...' : 'My Location'}
              </span>
            </button>
          </div>

          {/* Search results dropdown */}
          {showResults && searchResults.length > 0 && (
            <div className="mt-1 bg-card/95 backdrop-blur-sm rounded-lg border border-border/50 overflow-hidden max-h-48 overflow-y-auto">
              {searchResults.map((result, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectLocation(result)}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-secondary/50 transition-colors flex items-center gap-2"
                >
                  <MapPin className="w-3 h-3 text-primary flex-shrink-0" />
                  <span className="truncate text-foreground">{result.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Current city badge */}
      <div className="absolute top-3 right-3 z-[1000]">
        <div className="bg-primary/20 backdrop-blur-sm rounded-full px-3 py-1 border border-primary/30">
          <span className="text-xs font-medium text-primary">{currentCity}</span>
        </div>
      </div>
 
       {/* Map Legend */}
       <MapLegend layerSettings={layerSettings} currentCity={currentCity} />

      <div className={fullHeight ? "h-full min-h-[500px]" : "h-[280px]"}>
        <div ref={containerRef} className="h-full w-full" />
      </div>

      {/* Custom popup styles */}
      <style>{`
        .aqi-popup .leaflet-popup-content-wrapper {
          background: hsl(220, 20%, 13%);
          border: 1px solid hsl(220, 15%, 20%);
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }
        .aqi-popup .leaflet-popup-tip {
          background: hsl(220, 20%, 13%);
          border: 1px solid hsl(220, 15%, 20%);
        }
        .aqi-popup .leaflet-popup-close-button {
          color: #888 !important;
        }
        .aqi-popup .leaflet-popup-close-button:hover {
          color: #fff !important;
        }
        .user-location-marker {
          background: transparent !important;
          border: none !important;
        }
        .layer-tooltip {
          background: hsl(220, 20%, 13%) !important;
          border: 1px solid hsl(220, 15%, 25%) !important;
          border-radius: 6px !important;
          color: #fff !important;
          font-size: 11px !important;
          padding: 4px 8px !important;
        }
        .layer-tooltip::before {
          border-top-color: hsl(220, 20%, 13%) !important;
        }
      `}</style>
    </div>
  );
};

export default MapCard;
 
 // Map Legend Component
 interface MapLegendProps {
   layerSettings: {
     aqiHeatmap: boolean;
     pm25Concentration: boolean;
     windPatterns: boolean;
     trafficData: boolean;
     industrialZones: boolean;
     greenSpaces: boolean;
   };
   currentCity: string;
 }
 
 const MapLegend = ({ layerSettings, currentCity }: MapLegendProps) => {
   const [isExpanded, setIsExpanded] = useState(true);
   
   const activeLayers = [
     { key: 'aqiHeatmap', label: 'AQI Heatmap', icon: Flame, color: 'bg-gradient-to-r from-aqi-good via-aqi-moderate to-aqi-unhealthy', active: layerSettings.aqiHeatmap },
     { key: 'pm25Concentration', label: 'PM2.5 Markers', icon: CircleDot, color: 'bg-aqi-moderate', active: layerSettings.pm25Concentration },
     { key: 'windPatterns', label: 'Wind Patterns', icon: Wind, color: 'bg-blue-400', active: layerSettings.windPatterns },
     { key: 'industrialZones', label: 'Industrial Zones', icon: Factory, color: 'bg-orange-500', active: layerSettings.industrialZones },
     { key: 'greenSpaces', label: 'Green Spaces', icon: Trees, color: 'bg-green-500', active: layerSettings.greenSpaces },
     { key: 'trafficData', label: 'Traffic Data', icon: Car, color: 'bg-red-500', active: layerSettings.trafficData },
   ].filter(layer => layer.active);
   
   if (activeLayers.length === 0) return null;
   
   return (
     <div className="absolute bottom-3 left-3 z-[1000]">
       <div className="bg-card/95 backdrop-blur-sm rounded-lg border border-border/50 overflow-hidden shadow-lg">
         {/* Legend Header */}
         <button
           onClick={() => setIsExpanded(!isExpanded)}
           className="flex items-center gap-2 px-3 py-2 w-full hover:bg-secondary/50 transition-colors"
         >
           <Layers className="w-4 h-4 text-primary" />
           <span className="text-xs font-medium">Active Layers</span>
           <span className="ml-auto text-[10px] text-muted-foreground bg-primary/20 px-1.5 py-0.5 rounded-full">
             {activeLayers.length}
           </span>
         </button>
         
         {/* Legend Items */}
         {isExpanded && (
           <div className="px-3 pb-2 space-y-1.5 border-t border-border/30 pt-2">
             {activeLayers.map((layer) => {
               const Icon = layer.icon;
               return (
                 <div key={layer.key} className="flex items-center gap-2">
                   <div className={`w-3 h-3 rounded-sm ${layer.color}`} />
                   <Icon className="w-3 h-3 text-muted-foreground" />
                   <span className="text-[10px] text-muted-foreground">{layer.label}</span>
                 </div>
               );
             })}
             
             {/* Wind info if wind patterns enabled */}
             {layerSettings.windPatterns && cityWindData[currentCity] && (
               <div className="mt-2 pt-2 border-t border-border/30">
                 <div className="flex items-center gap-1.5 text-[10px] text-blue-400">
                   <Wind className="w-3 h-3" />
                   <span>{cityWindData[currentCity].speed} km/h</span>
                   <span className="text-muted-foreground">
                     {getWindDirectionLabel(cityWindData[currentCity].direction).split(' ')[0]}
                   </span>
                 </div>
               </div>
             )}
             
             {/* AQI Scale if heatmap or markers enabled */}
             {(layerSettings.aqiHeatmap || layerSettings.pm25Concentration) && (
               <div className="mt-2 pt-2 border-t border-border/30">
                 <div className="text-[9px] text-muted-foreground mb-1">AQI Scale</div>
                 <div className="flex items-center gap-0.5">
                   <div className="flex-1 h-1.5 rounded-l bg-aqi-good" title="Good (0-50)" />
                   <div className="flex-1 h-1.5 bg-aqi-moderate" title="Moderate (51-100)" />
                   <div className="flex-1 h-1.5 bg-aqi-sensitive" title="Unhealthy for Sensitive (101-150)" />
                   <div className="flex-1 h-1.5 bg-aqi-unhealthy" title="Unhealthy (151-200)" />
                   <div className="flex-1 h-1.5 rounded-r bg-aqi-hazardous" title="Hazardous (200+)" />
                 </div>
                 <div className="flex justify-between text-[8px] text-muted-foreground mt-0.5">
                   <span>0</span>
                   <span>50</span>
                   <span>100</span>
                   <span>150</span>
                   <span>200+</span>
                 </div>
               </div>
             )}
           </div>
         )}
       </div>
     </div>
   );
 };