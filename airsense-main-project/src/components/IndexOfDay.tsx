import { MoreHorizontal, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis, XAxis, Tooltip, ReferenceDot } from 'recharts';
import { useMemo } from 'react';

// Mock hourly data generator based on location
const generateHourlyData = (location: string, baseAqi: number) => {
  // Create variation based on location name hash for consistency
  const hash = location.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const variation = (hash % 30) - 15;
  
  return [
    { hour: '12am', aqi: Math.max(10, baseAqi - 30 + variation), time: '12:00 AM' },
    { hour: '4am', aqi: Math.max(10, baseAqi - 40 + variation), time: '4:00 AM' },
    { hour: '8am', aqi: Math.max(10, baseAqi - 10 + variation), time: '8:00 AM' },
    { hour: '12pm', aqi: Math.max(10, baseAqi + 5 + variation), time: '12:00 PM' },
    { hour: '4pm', aqi: Math.max(10, baseAqi + 15 + variation), time: '4:00 PM' },
    { hour: '8pm', aqi: Math.max(10, baseAqi - 5 + variation), time: '8:00 PM' },
    { hour: '11pm', aqi: Math.max(10, baseAqi - 20 + variation), time: '11:00 PM' },
  ];
};

const getAQIColor = (value: number) => {
  if (value <= 50) return 'hsl(var(--aqi-good))';
  if (value <= 100) return 'hsl(var(--aqi-moderate))';
  if (value <= 150) return 'hsl(var(--aqi-unhealthy-sensitive))';
  if (value <= 200) return 'hsl(var(--aqi-unhealthy))';
  return 'hsl(var(--aqi-very-unhealthy))';
};

const getAQILabel = (value: number) => {
  if (value <= 50) return 'Good';
  if (value <= 100) return 'Moderate';
  if (value <= 150) return 'Unhealthy for Sensitive';
  if (value <= 200) return 'Unhealthy';
  return 'Very Unhealthy';
};

const getChartGradientId = (aqi: number) => {
  if (aqi <= 50) return 'indexGradientGood';
  if (aqi <= 100) return 'indexGradientModerate';
  if (aqi <= 150) return 'indexGradientUnhealthySensitive';
  return 'indexGradientUnhealthy';
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const color = getAQIColor(data.aqi);
    return (
      <div className="glass-card p-2.5 border border-border/50 shadow-lg">
        <p className="text-xs text-muted-foreground mb-1">{data.time}</p>
        <p className="text-sm font-bold" style={{ color }}>
          AQI: {data.aqi}
        </p>
        <p className="text-xs" style={{ color }}>{getAQILabel(data.aqi)}</p>
      </div>
    );
  }
  return null;
};

interface IndexOfDayProps {
  location?: string;
  currentAqi?: number;
}

const IndexOfDay = ({ location = 'San Francisco', currentAqi = 119 }: IndexOfDayProps) => {
  const hourlyData = useMemo(() => generateHourlyData(location, currentAqi), [location, currentAqi]);
  
  const maxAqi = Math.max(...hourlyData.map(d => d.aqi));
  const minAqi = Math.min(...hourlyData.map(d => d.aqi));
  const peakHour = hourlyData.find(d => d.aqi === maxAqi);
  const lowHour = hourlyData.find(d => d.aqi === minAqi);
  const currentHour = new Date().getHours();
  const avgAqi = Math.round(hourlyData.reduce((acc, d) => acc + d.aqi, 0) / hourlyData.length);

  // Determine current period index (approximate)
  const currentPeriodIndex = currentHour < 4 ? 0 : currentHour < 8 ? 1 : currentHour < 12 ? 2 : currentHour < 16 ? 3 : currentHour < 20 ? 4 : currentHour < 23 ? 5 : 6;
  const currentData = hourlyData[currentPeriodIndex];
  const gradientId = getChartGradientId(avgAqi);

  return (
      <div className="dashboard-card p-5 h-full min-h-[320px] flex flex-col overflow-hidden">
       {/* Background accent */}
       <div 
         className="absolute bottom-0 left-0 w-40 h-40 rounded-full blur-3xl opacity-10"
         style={{ background: getAQIColor(avgAqi) }}
       />
       
       <div className="relative flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
           <div className="p-1.5 rounded-lg bg-primary/10">
             <Clock className="w-4 h-4 text-primary" />
           </div>
           <h3 className="text-sm font-semibold text-foreground/90">Index of The Day</h3>
        </div>
        <button className="p-1 hover:bg-secondary/50 rounded-lg transition-colors">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Location indicator */}
       <div className="relative text-xs text-muted-foreground mb-3 truncate">
         <span className="px-2 py-0.5 rounded-full bg-secondary/50 text-[10px]">📍 {location}</span>
      </div>

      {/* Current & Average Stats */}
       <div className="relative flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
             className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-500 border border-white/5"
            style={{ 
              backgroundColor: `${getAQIColor(currentData.aqi)}20`,
              color: getAQIColor(currentData.aqi),
              boxShadow: `0 0 12px ${getAQIColor(currentData.aqi)}40`
            }}
          >
            {currentData.aqi}
          </div>
          <div>
             <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Current</p>
            <p className="text-xs font-medium transition-colors duration-300" style={{ color: getAQIColor(currentData.aqi) }}>
              {getAQILabel(currentData.aqi)}
            </p>
          </div>
        </div>
         <div className="text-right p-2 rounded-lg bg-secondary/30">
           <p className="text-[10px] text-muted-foreground font-medium">Avg Today</p>
           <p className="text-lg font-bold tabular-nums transition-colors duration-300" style={{ color: getAQIColor(avgAqi) }}>{avgAqi}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-[80px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourlyData} margin={{ top: 10, right: 5, left: 5, bottom: 0 }}>
            <defs>
              <linearGradient id="indexGradientGood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--aqi-good))" stopOpacity={0.4} />
                <stop offset="50%" stopColor="hsl(var(--aqi-good))" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(var(--aqi-good))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="indexGradientModerate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--aqi-moderate))" stopOpacity={0.4} />
                <stop offset="50%" stopColor="hsl(var(--aqi-moderate))" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(var(--aqi-moderate))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="indexGradientUnhealthySensitive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--aqi-unhealthy-sensitive))" stopOpacity={0.4} />
                <stop offset="50%" stopColor="hsl(var(--aqi-unhealthy-sensitive))" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(var(--aqi-unhealthy-sensitive))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="indexGradientUnhealthy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--aqi-unhealthy))" stopOpacity={0.4} />
                <stop offset="50%" stopColor="hsl(var(--aqi-unhealthy))" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(var(--aqi-unhealthy))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="hour" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
              interval={1}
            />
            <YAxis domain={[Math.max(0, minAqi - 20), maxAqi + 20]} hide />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="aqi"
              stroke={getAQIColor(avgAqi)}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ 
                r: 5, 
                fill: getAQIColor(avgAqi), 
                stroke: 'hsl(var(--background))',
                strokeWidth: 2
              }}
            />
            {/* Peak indicator */}
            {peakHour && (
              <ReferenceDot 
                x={peakHour.hour} 
                y={peakHour.aqi} 
                r={4} 
                fill={getAQIColor(peakHour.aqi)} 
                stroke="hsl(var(--background))"
                strokeWidth={2}
              />
            )}
            {/* Low indicator */}
            {lowHour && (
              <ReferenceDot 
                x={lowHour.hour} 
                y={lowHour.aqi} 
                r={4} 
                fill={getAQIColor(lowHour.aqi)} 
                stroke="hsl(var(--background))"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Peak & Low indicators */}
       <div className="relative flex items-center justify-between mt-3 pt-3 border-t border-white/5">
         <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-secondary/20">
          <TrendingUp className="w-3 h-3" style={{ color: getAQIColor(maxAqi) }} />
          <span className="text-xs text-muted-foreground">Peak:</span>
           <span className="text-xs font-semibold tabular-nums" style={{ color: getAQIColor(maxAqi) }}>
            {maxAqi} @ {peakHour?.hour}
          </span>
        </div>
         <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-secondary/20">
          <TrendingDown className="w-3 h-3" style={{ color: getAQIColor(minAqi) }} />
          <span className="text-xs text-muted-foreground">Low:</span>
           <span className="text-xs font-semibold tabular-nums" style={{ color: getAQIColor(minAqi) }}>
            {minAqi} @ {lowHour?.hour}
          </span>
        </div>
      </div>
    </div>
  );
};

export default IndexOfDay;