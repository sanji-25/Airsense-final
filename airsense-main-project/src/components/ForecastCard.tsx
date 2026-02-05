import { Sun, Cloud, CloudRain, Wind, Thermometer, ArrowUp, ArrowDown } from 'lucide-react';

interface ForecastCardProps {
  day: string;
  date: string;
  aqi: number;
  high: number;
  low: number;
  isToday?: boolean;
}

const getAQIColor = (value: number) => {
  if (value <= 50) return 'hsl(var(--aqi-good))';
  if (value <= 100) return 'hsl(var(--aqi-moderate))';
  if (value <= 150) return 'hsl(var(--aqi-unhealthy-sensitive))';
  if (value <= 200) return 'hsl(var(--aqi-unhealthy))';
  if (value <= 300) return 'hsl(var(--aqi-very-unhealthy))';
  return 'hsl(var(--aqi-hazardous))';
};

const getWeatherIcon = (aqi: number) => {
  if (aqi <= 50) return Sun;
  if (aqi <= 100) return Cloud;
  if (aqi <= 150) return Wind;
  return CloudRain;
};

const ForecastCard = ({ day, date, aqi, high, low, isToday }: ForecastCardProps) => {
  const color = getAQIColor(aqi);
  const WeatherIcon = getWeatherIcon(aqi);

  return (
    <div 
      className={`glass-card p-4 text-center min-w-[100px] transition-all duration-500 hover:scale-105 hover:-translate-y-1 group ${
        isToday ? 'ring-2 ring-primary/50 shadow-lg shadow-primary/20' : ''
      }`}
    >
      <p className={`text-sm font-medium transition-colors duration-300 ${isToday ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`}>
        {isToday ? 'Today' : day}
      </p>
      <p className="text-xs text-muted-foreground mb-3">{date}</p>
      
      {/* Weather icon */}
      <div className="relative mb-2">
        <WeatherIcon 
          className="w-6 h-6 mx-auto text-muted-foreground/70 transition-all duration-300 group-hover:text-primary group-hover:scale-110" 
        />
      </div>
      
      {/* AQI indicator with animation */}
      <div 
        className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3 transition-all duration-500 group-hover:scale-110 relative overflow-hidden"
        style={{ 
          backgroundColor: `${color}20`,
          boxShadow: `0 0 25px ${color}40`
        }}
      >
        {/* Animated ring */}
        <div 
          className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${color}40, transparent)`,
            animation: 'spin 3s linear infinite',
          }}
        />
        <span className="font-bold text-lg relative z-10 transition-transform duration-300 group-hover:scale-110" style={{ color }}>
          {aqi}
        </span>
      </div>
      
      {/* Temperature with icons */}
      <div className="flex justify-center items-center gap-3 text-xs">
        <div className="flex items-center gap-0.5 text-foreground">
          <ArrowUp className="w-3 h-3 text-primary" />
          <span>{high}°</span>
        </div>
        <div className="flex items-center gap-0.5 text-muted-foreground">
          <ArrowDown className="w-3 h-3 text-accent" />
          <span>{low}°</span>
        </div>
      </div>
    </div>
  );
};

export default ForecastCard;
