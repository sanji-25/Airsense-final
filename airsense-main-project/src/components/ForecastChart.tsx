import { MoreHorizontal, TrendingUp, Calendar } from 'lucide-react';
import { useMemo } from 'react';

interface ForecastData {
  time: string;
  days: { date: string; level: number; aqi: number }[];
}

const getAQILevel = (aqi: number): number => {
  if (aqi <= 25) return 1;
  if (aqi <= 50) return 2;
  if (aqi <= 75) return 3;
  if (aqi <= 100) return 4;
  return 5;
};

const getAQIColor = (level: number): string => {
  switch (level) {
    case 1: return 'bg-aqi-good';
    case 2: return 'bg-aqi-good/70';
    case 3: return 'bg-aqi-moderate';
    case 4: return 'bg-aqi-unhealthy-sensitive';
    case 5: return 'bg-aqi-unhealthy';
    default: return 'bg-muted-foreground/40';
  }
};

const getAQITextColor = (level: number): string => {
  switch (level) {
    case 1: return 'text-aqi-good';
    case 2: return 'text-aqi-good';
    case 3: return 'text-aqi-moderate';
    case 4: return 'text-aqi-unhealthy-sensitive';
    case 5: return 'text-aqi-unhealthy';
    default: return 'text-muted-foreground';
  }
};

// Generate forecast data based on location
const generateForecastData = (location: string, baseAqi: number): ForecastData[] => {
  const hash = location.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const today = new Date();
  
  const getDayName = (offset: number) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const date = new Date(today);
    date.setDate(date.getDate() + offset);
    return `${days[date.getDay()]} ${date.getDate()}`;
  };

  const times = ['12 am', '4 am', '8 am', '12 pm', '4 pm', '8 pm'];
  
  return times.map((time, timeIdx) => ({
    time,
    days: Array.from({ length: 7 }, (_, dayIdx) => {
      // Generate AQI based on time of day and random variation
      const timeVariation = timeIdx === 3 || timeIdx === 4 ? 20 : timeIdx === 0 || timeIdx === 1 ? -15 : 0;
      const dayVariation = ((hash + dayIdx * 17) % 40) - 20;
      const aqi = Math.max(10, Math.min(200, baseAqi + timeVariation + dayVariation));
      return {
        date: getDayName(dayIdx),
        level: getAQILevel(aqi),
        aqi
      };
    })
  }));
};

const legendItems = [
  { label: 'Good', color: 'bg-aqi-good', range: '0-50' },
  { label: 'Moderate', color: 'bg-aqi-moderate', range: '51-100' },
  { label: 'Unhealthy', color: 'bg-aqi-unhealthy-sensitive', range: '101-150' },
  { label: 'Bad', color: 'bg-aqi-unhealthy', range: '151+' },
];

interface ForecastChartProps {
  location?: string;
  currentAqi?: number;
}

const ForecastChart = ({ location = 'San Francisco', currentAqi = 119 }: ForecastChartProps) => {
  const forecastData = useMemo(() => generateForecastData(location, currentAqi), [location, currentAqi]);
  const days = forecastData[0].days.map(d => d.date);
  
  // Calculate daily averages
  const dailyAverages = days.map((_, dayIdx) => {
    const dayAqis = forecastData.map(row => row.days[dayIdx].aqi);
    return Math.round(dayAqis.reduce((a, b) => a + b, 0) / dayAqis.length);
  });

  const bestDay = dailyAverages.indexOf(Math.min(...dailyAverages));
  const worstDay = dailyAverages.indexOf(Math.max(...dailyAverages));

  return (
    <div className="dashboard-card p-4 h-full min-h-[340px] flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">7-Day Forecast</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">📍 {location}</span>
          <button className="p-1 hover:bg-secondary/50 rounded-lg transition-colors">
            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Best/Worst day indicators */}
      <div className="flex items-center gap-4 mb-3 text-xs">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3 h-3 text-aqi-good" />
          <span className="text-muted-foreground">Best:</span>
          <span className="text-aqi-good font-medium">{days[bestDay]} ({dailyAverages[bestDay]})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3 h-3 text-aqi-unhealthy-sensitive rotate-180" />
          <span className="text-muted-foreground">Worst:</span>
          <span className="text-aqi-unhealthy-sensitive font-medium">{days[worstDay]} ({dailyAverages[worstDay]})</span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto scrollbar-thin scroll-smooth pb-2 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-secondary/30 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary/40 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-primary/60 [&::-webkit-scrollbar-thumb]:transition-colors">
        <div className="min-w-[420px]">
          {/* Grid header with days */}
          <div className="flex mb-2">
            <div className="w-14 flex-shrink-0" />
            {days.map((day, i) => (
              <div 
                key={i} 
                className={`flex-1 text-center text-xs pb-2 font-medium transition-colors ${
                  i === 0 ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {i === 0 ? 'Today' : day}
              </div>
            ))}
          </div>

          {/* Grid rows */}
          <div className="space-y-1.5">
            {forecastData.map((row, rowIndex) => (
              <div key={rowIndex} className="flex items-center group">
                <div className="w-14 flex-shrink-0 text-xs text-muted-foreground pr-2 font-medium">
                  {row.time}
                </div>
                <div className="flex flex-1 gap-1">
                  {row.days.map((cell, cellIndex) => (
                    <div key={cellIndex} className="flex-1">
                      <div 
                        className={`h-8 rounded-lg ${getAQIColor(cell.level)} transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-current/20 cursor-pointer relative group/cell flex items-center justify-center`}
                        title={`${days[cellIndex]}: AQI ${cell.aqi}`}
                      >
                        {/* Show AQI value on hover with smooth transition */}
                        <span className="text-[10px] font-bold text-background/80 opacity-0 group-hover/cell:opacity-100 transition-all duration-200 drop-shadow-sm scale-90 group-hover/cell:scale-100">
                          {cell.aqi}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-3 mt-3 pt-3 border-t border-border/30">
        {legendItems.map((item, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded-sm ${item.color}`} />
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForecastChart;