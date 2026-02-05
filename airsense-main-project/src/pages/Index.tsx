import { useState, useCallback, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import Sidebar from '@/components/Sidebar';
import DashboardHeader from '@/components/DashboardHeader';
import MapCard from '@/components/MapCard';
import LiveAQICard from '@/components/LiveAQICard';
import EnvironmentalData from '@/components/EnvironmentalData';
import IndexOfDay from '@/components/IndexOfDay';
import HealthTipsCompact from '@/components/HealthTipsCompact';
import ForecastChart from '@/components/ForecastChart';
import WatchList from '@/components/WatchList';
import AQIAssistant from '@/components/AQIAssistant';
import ApiKeyBanner from '@/components/ApiKeyBanner';
import PollutantComparisonChart from '@/components/PollutantComparisonChart';
import AQITrendChart from '@/components/AQITrendChart';
 import AIInsightsPanel from '@/components/AIInsightsPanel';
 import MLPredictionPanel from '@/components/MLPredictionPanel';
 import PredictionAccuracyPanel from '@/components/PredictionAccuracyPanel';
 import WeeklyAccuracyReport from '@/components/WeeklyAccuracyReport';
 import AQIPredictorPanel from '@/components/AQIPredictorPanel';
import { useAQIData } from '@/hooks/useAQIData';
import { Map, BarChart3, Target, FileText, Layers, LayoutGrid } from 'lucide-react';

// Mock city data for AQI and environmental readings (fallback)
const cityData: Record<string, { aqi: number; pm25: number; wind: number; temperature: number; humidity: number }> = {
  'San Francisco': { aqi: 119, pm25: 12.0, wind: 8.1, temperature: 24, humidity: 90 },
  'New York': { aqi: 85, pm25: 18.5, wind: 20.8, temperature: 20, humidity: 75 },
  'Los Angeles': { aqi: 145, pm25: 35.2, wind: 5.4, temperature: 32, humidity: 45 },
  'London': { aqi: 62, pm25: 8.3, wind: 22.3, temperature: 15, humidity: 82 },
  'Paris': { aqi: 75, pm25: 14.1, wind: 9.8, temperature: 22, humidity: 68 },
  'Tokyo': { aqi: 42, pm25: 6.5, wind: 12.5, temperature: 18, humidity: 65 },
  'Beijing': { aqi: 185, pm25: 89.3, wind: 8.5, temperature: 28, humidity: 55 },
  'Delhi': { aqi: 245, pm25: 156.7, wind: 4.1, temperature: 35, humidity: 48 },
  'Sydney': { aqi: 28, pm25: 4.2, wind: 15.2, temperature: 26, humidity: 60 },
  'Mumbai': { aqi: 168, pm25: 72.5, wind: 8.9, temperature: 33, humidity: 85 },
  'Ho Chi Minh City': { aqi: 150, pm25: 45.2, wind: 17.8, temperature: 34, humidity: 78 },
};

const Index = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentLocation, setCurrentLocation] = useState('San Francisco');
  const [currentData, setCurrentData] = useState(cityData['San Francisco']);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLiveData, setIsLiveData] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [showApiKeyBanner, setShowApiKeyBanner] = useState(false);
   const [layerSettings, setLayerSettings] = useState(() => {
     // Load from localStorage on initial mount
     const saved = localStorage.getItem('airsense-layer-settings');
     if (saved) {
       try {
         return JSON.parse(saved);
       } catch {
         // If parsing fails, return defaults
       }
     }
     return {
       aqiHeatmap: true,
       pm25Concentration: true,
       windPatterns: false,
       trafficData: false,
       industrialZones: true,
       greenSpaces: false,
     };
   });
  
  const { fetchAQIData, loading, apiKeyInvalid } = useAQIData();

  const handleLayerToggle = (layerKey: keyof typeof layerSettings) => {
     setLayerSettings(prev => {
       const newSettings = {
         ...prev,
         [layerKey]: !prev[layerKey]
       };
       // Persist to localStorage
       localStorage.setItem('airsense-layer-settings', JSON.stringify(newSettings));
       return newSettings;
     });
  };

  // Show banner when API key is invalid
  useEffect(() => {
    if (apiKeyInvalid) {
      setShowApiKeyBanner(true);
    }
  }, [apiKeyInvalid]);

  const handleLocationChange = useCallback(async (location: string) => {
    setIsTransitioning(true);
    setCurrentLocation(location);
    
    // Try to fetch live data
    try {
      const data = await fetchAQIData(location);
      setCurrentData(data);
      setIsLiveData(data.isLive);
    } catch (error) {
      // Fallback to mock data
      const data = cityData[location] || {
        aqi: Math.floor(Math.random() * 200) + 30,
        pm25: Math.round((Math.random() * 50 + 5) * 10) / 10,
        wind: Math.round((Math.random() * 20 + 2) * 10) / 10,
        temperature: Math.floor(Math.random() * 25) + 10,
        humidity: Math.floor(Math.random() * 50) + 40,
      };
      setCurrentData(data);
      setIsLiveData(false);
    }
    
    // Reset transition after animation completes
    setTimeout(() => setIsTransitioning(false), 300);
  }, [fetchAQIData]);

  // Fetch initial data on mount
  useEffect(() => {
    handleLocationChange('San Francisco');
  }, []);

  const aqiLevel = currentData.aqi <= 50 ? 'good' : currentData.aqi <= 100 ? 'moderate' : currentData.aqi <= 200 ? 'unhealthy' : 'hazardous';

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* API Key Invalid Banner */}
      {showApiKeyBanner && (
        <ApiKeyBanner onDismiss={() => setShowApiKeyBanner(false)} />
      )}

      {/* Ambient background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] animate-orb-float" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] animate-orb-float-reverse" />
      </div>

      {/* Sidebar - hidden on mobile, shown on md+ */}
      <div className="hidden md:block">
        <Sidebar
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          onExpandChange={setSidebarExpanded}
        />
      </div>

      {/* Mobile bottom navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border/50 z-50 px-2 py-2 safe-area-inset-bottom">
        <div className="flex items-center justify-around">
          {[
            { id: 'dashboard', icon: LayoutGrid, label: 'Home' },
            { id: 'map', icon: Map, label: 'Map' },
            { id: 'analytics', icon: BarChart3, label: 'Analytics' },
            { id: 'sensors', icon: Target, label: 'Sensors' },
            { id: 'reports', icon: FileText, label: 'More' },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main content - adjust padding based on sidebar state and device */}
      <main className={`min-h-screen transition-all duration-300 ease-out relative z-10 ${
        sidebarExpanded ? 'md:pl-48' : 'md:pl-16'
      } pb-20 md:pb-0`}>
        <div className="p-4 md:p-6 max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <DashboardHeader location={currentLocation} />
            <div className="flex items-center gap-2 flex-wrap">
              {isLiveData && (
                <span className="flex items-center gap-1.5 text-xs text-aqi-good bg-aqi-good/10 px-3 py-1.5 rounded-full border border-aqi-good/20 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-aqi-good" />
                  Live Data
                </span>
              )}
              {loading && (
                <span className="flex items-center gap-1.5 text-xs text-primary bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
                  <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  Loading...
                </span>
              )}
            </div>
          </div>

          {/* Content based on active tab */}
          {activeTab === 'dashboard' && (
            <div className={`grid grid-cols-12 gap-5 transition-all duration-500 ease-out ${isTransitioning ? 'opacity-60 scale-[0.995]' : 'opacity-100 scale-100'}`}>
              {/* Row 1: Map + Live AQI */}
              <div className="col-span-12 lg:col-span-9 animate-[fadeInUp_0.5s_ease-out]">
                <MapCard onLocationChange={handleLocationChange} layerSettings={layerSettings} />
              </div>
              <div className="col-span-12 lg:col-span-3 animate-[fadeInUp_0.5s_ease-out_0.1s_both]">
                <LiveAQICard aqi={currentData.aqi} location={currentLocation} />
              </div>

              {/* Row 2: Environmental Data + Index of Day + Health Tips */}
              <div className="col-span-12 md:col-span-6 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.15s_both]">
                <EnvironmentalData 
                  pm25={currentData.pm25} 
                  wind={currentData.wind} 
                  temperature={currentData.temperature} 
                  humidity={currentData.humidity}
                  location={currentLocation}
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.2s_both]">
                <IndexOfDay location={currentLocation} currentAqi={currentData.aqi} />
              </div>
              <div className="col-span-12 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.25s_both]">
                <HealthTipsCompact aqiLevel={aqiLevel} currentAqi={currentData.aqi} />
              </div>

              {/* Row 3: Forecast + Watchlist */}
               <div className="col-span-12 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.3s_both]">
                <ForecastChart location={currentLocation} currentAqi={currentData.aqi} />
              </div>
               <div className="col-span-12 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.32s_both]">
                 <MLPredictionPanel
                   currentAQI={currentData.aqi}
                   pm25={currentData.pm25}
                   temperature={currentData.temperature}
                   humidity={currentData.humidity}
                   windSpeed={currentData.wind}
                   location={currentLocation}
                 />
               </div>
               <div className="col-span-12 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.35s_both]">
                <WatchList 
                  onLocationSelect={handleLocationChange} 
                  currentLocation={currentLocation}
                />
              </div>

              {/* Row 4: AI Assistant - Centered */}
               {/* Row 4: AI Insights Panel */}
              <div className="col-span-12 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.4s_both]">
                 <AIInsightsPanel
                   aqiData={{
                     currentAQI: currentData.aqi,
                     pm25: currentData.pm25,
                     pm10: currentData.pm25 * 1.5, // Estimate PM10 from PM25
                     o3: Math.round(currentData.aqi * 0.4), // Estimate O3
                     location: currentLocation,
                     forecast: [
                       { day: 'Today', aqi: currentData.aqi },
                       { day: 'Tomorrow', aqi: Math.round(currentData.aqi * 0.95) },
                       { day: 'Day 3', aqi: Math.round(currentData.aqi * 0.9) },
                       { day: 'Day 4', aqi: Math.round(currentData.aqi * 0.92) },
                       { day: 'Day 5', aqi: Math.round(currentData.aqi * 0.88) },
                       { day: 'Day 6', aqi: Math.round(currentData.aqi * 0.85) },
                       { day: 'Day 7', aqi: Math.round(currentData.aqi * 0.87) },
                     ],
                   }}
                 />
               </div>
 
               {/* Prediction Accuracy Panel */}
               <div className="col-span-12 md:col-span-6 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.45s_both]">
                 <PredictionAccuracyPanel location={currentLocation} />
               </div>
 
               {/* Weekly Accuracy Report */}
               <div className="col-span-12 md:col-span-6 lg:col-span-4 animate-[fadeInUp_0.5s_ease-out_0.48s_both]">
                 <WeeklyAccuracyReport location={currentLocation} />
               </div>

               {/* AQI Predictor Panel - Full width */}
               <div className="col-span-12 animate-[fadeInUp_0.5s_ease-out_0.5s_both]">
                 <AQIPredictorPanel />
               </div>

               {/* AI Assistant */}
               <div className="col-span-12 flex items-center justify-center animate-[fadeInUp_0.5s_ease-out_0.55s_both]">
                 <div className="w-full max-w-xl">
                   <AQIAssistant variant="inline" />
                 </div>
               </div>
            </div>
          )}

          {activeTab === 'map' && (
            <div className="animate-[fadeInUp_0.5s_ease-out]">
              <div className="dashboard-card overflow-hidden">
                <div className="p-4 border-b border-border/30 flex items-center justify-between">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    Full Map View
                  </h2>
                  <span className="text-sm text-muted-foreground">
                    Click markers for details • Use search or "My Location" to navigate
                  </span>
                </div>
                <div className="h-[calc(100vh-200px)]">
                  <MapCard onLocationChange={handleLocationChange} fullHeight layerSettings={layerSettings} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="grid grid-cols-12 gap-5 animate-[fadeInUp_0.5s_ease-out]">
              <div className="col-span-12">
                <div className="dashboard-card p-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    Analytics Dashboard
                  </h2>
                  <p className="text-muted-foreground mb-6">Detailed analysis of air quality trends and pollutant data for {currentLocation}</p>
                </div>
              </div>
              <div className="col-span-12 lg:col-span-6">
                <AQITrendChart />
              </div>
              <div className="col-span-12 lg:col-span-6">
                <PollutantComparisonChart />
              </div>
              <div className="col-span-12 lg:col-span-4">
                <EnvironmentalData 
                  pm25={currentData.pm25} 
                  wind={currentData.wind} 
                  temperature={currentData.temperature} 
                  humidity={currentData.humidity}
                  location={currentLocation}
                />
              </div>
              <div className="col-span-12 lg:col-span-8">
                <ForecastChart location={currentLocation} currentAqi={currentData.aqi} />
              </div>
            </div>
          )}

          {activeTab === 'sensors' && (
            <div className="animate-[fadeInUp_0.5s_ease-out]">
              <div className="dashboard-card p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Sensor Network
                </h2>
                <p className="text-muted-foreground mb-6">Monitor and manage air quality sensors in your network</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {['Sensor A-001', 'Sensor A-002', 'Sensor B-001', 'Sensor B-002', 'Sensor C-001', 'Sensor C-002'].map((sensor, i) => (
                    <div key={sensor} className="glass-card p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-medium">{sensor}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${i % 3 === 0 ? 'bg-aqi-moderate/20 text-aqi-moderate' : 'bg-aqi-good/20 text-aqi-good'}`}>
                          {i % 3 === 0 ? 'Maintenance' : 'Online'}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <p>Location: Zone {String.fromCharCode(65 + i)}</p>
                        <p>Last reading: {Math.floor(Math.random() * 60)} min ago</p>
                        <p>AQI: {Math.floor(Math.random() * 100) + 20}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="animate-[fadeInUp_0.5s_ease-out]">
              <div className="dashboard-card p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Reports
                </h2>
                <p className="text-muted-foreground mb-6">Generate and download air quality reports</p>
                <div className="space-y-3">
                  {['Daily Summary Report', 'Weekly Trend Analysis', 'Monthly Health Impact Report', 'Annual Environmental Report'].map((report, i) => (
                    <div key={report} className="glass-card p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">{report}</p>
                          <p className="text-xs text-muted-foreground">Last generated: {i + 1} day{i > 0 ? 's' : ''} ago</p>
                        </div>
                      </div>
                      <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'layers' && (
            <div className="animate-[fadeInUp_0.5s_ease-out]">
              <div className="dashboard-card p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" />
                  Map Layers
                </h2>
                <p className="text-muted-foreground mb-6">Customize the data layers displayed on the map</p>
                <div className="space-y-4">
                  {[
                    { name: 'AQI Heatmap', desc: 'Show air quality index as a color gradient', key: 'aqiHeatmap' as const },
                    { name: 'PM2.5 Concentration', desc: 'Display fine particulate matter levels', key: 'pm25Concentration' as const },
                    { name: 'Wind Patterns', desc: 'Show wind direction and speed', key: 'windPatterns' as const },
                    { name: 'Traffic Data', desc: 'Overlay traffic density information', key: 'trafficData' as const },
                    { name: 'Industrial Zones', desc: 'Highlight industrial areas', key: 'industrialZones' as const },
                    { name: 'Green Spaces', desc: 'Show parks and forested areas', key: 'greenSpaces' as const },
                  ].map((layer) => (
                    <div key={layer.name} className="glass-card p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{layer.name}</p>
                        <p className="text-xs text-muted-foreground">{layer.desc}</p>
                      </div>
                      <Switch
                        checked={layerSettings[layer.key]}
                        onCheckedChange={() => handleLayerToggle(layer.key)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="mt-8 pt-6 border-t border-border/30 text-center animate-[fadeIn_0.5s_ease-out_0.5s_both] space-y-2">
            <p className="text-xs text-muted-foreground">
              AirSense Dashboard • Real-time Air Quality Monitoring • 
              <span className="text-primary ml-1">Powered by AI</span>
            </p>
            <p className="text-[10px] text-muted-foreground/70">
              Built by <span className="text-foreground font-medium">404 Coders</span> • 
              <span className="ml-1">Sanjay Kumar K</span> • 
              <span className="ml-1">Saqlain Ahmed</span> • 
              <span className="ml-1">Shailesh Kumar V</span>
            </p>
          </footer>
        </div>
      </main>

      {/* AI Assistant Chatbot - floating version for non-dashboard tabs */}
      {activeTab !== 'dashboard' && <AQIAssistant />}
    </div>
  );
};

export default Index;
