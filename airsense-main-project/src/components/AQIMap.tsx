import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface AQILocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  updatedAt: string;
}

const locations: AQILocation[] = [
  { id: '1', name: 'Downtown SF', lat: 37.7749, lng: -122.4194, aqi: 72, updatedAt: '5 min ago' },
  { id: '2', name: 'Mission District', lat: 37.7599, lng: -122.4148, aqi: 85, updatedAt: '3 min ago' },
  { id: '3', name: 'Marina', lat: 37.8015, lng: -122.4367, aqi: 45, updatedAt: '8 min ago' },
  { id: '4', name: 'Castro', lat: 37.7609, lng: -122.4350, aqi: 68, updatedAt: '2 min ago' },
  { id: '5', name: 'SOMA', lat: 37.7785, lng: -122.3950, aqi: 92, updatedAt: '6 min ago' },
  { id: '6', name: 'Haight-Ashbury', lat: 37.7692, lng: -122.4481, aqi: 55, updatedAt: '4 min ago' },
  { id: '7', name: 'Sunset', lat: 37.7600, lng: -122.4850, aqi: 38, updatedAt: '7 min ago' },
  { id: '8', name: 'Richmond', lat: 37.7800, lng: -122.4750, aqi: 42, updatedAt: '5 min ago' },
  { id: '9', name: 'Potrero Hill', lat: 37.7600, lng: -122.4000, aqi: 78, updatedAt: '3 min ago' },
  { id: '10', name: 'Noe Valley', lat: 37.7502, lng: -122.4337, aqi: 62, updatedAt: '4 min ago' },
  { id: '11', name: 'Oakland Downtown', lat: 37.8044, lng: -122.2712, aqi: 105, updatedAt: '6 min ago' },
  { id: '12', name: 'Berkeley', lat: 37.8716, lng: -122.2727, aqi: 58, updatedAt: '8 min ago' },
];

const getAQIColor = (value: number): string => {
  if (value <= 50) return '#22c55e'; // Good - green
  if (value <= 100) return '#eab308'; // Moderate - yellow
  if (value <= 150) return '#f97316'; // Unhealthy for sensitive - orange
  if (value <= 200) return '#ef4444'; // Unhealthy - red
  if (value <= 300) return '#a855f7'; // Very Unhealthy - purple
  return '#881337'; // Hazardous - maroon
};

const getAQILabel = (value: number): string => {
  if (value <= 50) return 'Good';
  if (value <= 100) return 'Moderate';
  if (value <= 150) return 'Unhealthy for Sensitive';
  if (value <= 200) return 'Unhealthy';
  if (value <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};

// Custom dark map style handler
const MapStyle = () => {
  const map = useMap();
  
  useEffect(() => {
    map.invalidateSize();
  }, [map]);
  
  return null;
};

const AQIMap = () => {
  const center: [number, number] = [37.7749, -122.4194];

  return (
    <div className="glass-card-strong overflow-hidden animate-slide-up-delay-2">
      <div className="p-4 border-b border-border/30">
        <h2 className="text-lg font-semibold">Regional Air Quality Map</h2>
        <p className="text-sm text-muted-foreground">Real-time AQI across Bay Area</p>
      </div>
      
      <div className="relative h-[400px]">
        <MapContainer
          center={center}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <MapStyle />
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          
          {locations.map((location) => (
            <CircleMarker
              key={location.id}
              center={[location.lat, location.lng]}
              radius={Math.max(15, location.aqi / 5)}
              pathOptions={{
                color: getAQIColor(location.aqi),
                fillColor: getAQIColor(location.aqi),
                fillOpacity: 0.6,
                weight: 2,
              }}
            >
              <Popup className="aqi-popup">
                <div className="p-2 min-w-[150px]">
                  <h3 className="font-semibold text-foreground mb-1">{location.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <span 
                      className="text-2xl font-bold"
                      style={{ color: getAQIColor(location.aqi) }}
                    >
                      {location.aqi}
                    </span>
                    <span className="text-xs text-muted-foreground">AQI</span>
                  </div>
                  <span 
                    className="inline-block text-xs px-2 py-1 rounded-full"
                    style={{ 
                      backgroundColor: `${getAQIColor(location.aqi)}20`,
                      color: getAQIColor(location.aqi)
                    }}
                  >
                    {getAQILabel(location.aqi)}
                  </span>
                  <p className="text-xs text-muted-foreground mt-2">
                    Updated {location.updatedAt}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 glass-card p-3 z-[1000]">
          <p className="text-xs font-medium mb-2 text-foreground">AQI Legend</p>
          <div className="space-y-1">
            {[
              { label: 'Good', color: '#22c55e', range: '0-50' },
              { label: 'Moderate', color: '#eab308', range: '51-100' },
              { label: 'Unhealthy*', color: '#f97316', range: '101-150' },
              { label: 'Unhealthy', color: '#ef4444', range: '151-200' },
              { label: 'Very Unhealthy', color: '#a855f7', range: '201-300' },
              { label: 'Hazardous', color: '#881337', range: '301+' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-xs">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-muted-foreground">{item.range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AQIMap;
