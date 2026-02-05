import { useState } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface HourlyData {
  time: string;
  hour: number;
  aqi: number;
  pm25: number;
  pm10: number;
}

// Generate mock 24-hour data
const generateHourlyData = (): HourlyData[] => {
  const data: HourlyData[] = [];
  const now = new Date();
  
  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
    const baseAQI = 60 + Math.sin(i / 4) * 20;
    const variation = Math.random() * 15 - 7.5;
    
    data.push({
      time: hour.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
      hour: hour.getHours(),
      aqi: Math.round(baseAQI + variation),
      pm25: Math.round((baseAQI + variation) * 0.6),
      pm10: Math.round((baseAQI + variation) * 0.9),
    });
  }
  
  return data;
};

const hourlyData = generateHourlyData();

const getAQIGradientColor = (aqi: number) => {
  if (aqi <= 50) return '#22c55e';
  if (aqi <= 100) return '#eab308';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  return '#a855f7';
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const color = getAQIGradientColor(data.aqi);
    
    return (
      <div className="glass-card p-4 min-w-[150px] border border-border/50">
        <p className="text-sm font-medium text-foreground mb-2">{label}</p>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">AQI</span>
            <span className="text-sm font-bold" style={{ color }}>{data.aqi}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">PM2.5</span>
            <span className="text-sm text-foreground">{data.pm25} µg/m³</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">PM10</span>
            <span className="text-sm text-foreground">{data.pm10} µg/m³</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

type TimeRange = '6h' | '12h' | '24h';

const AQITrendChart = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  
  const getFilteredData = () => {
    switch (timeRange) {
      case '6h':
        return hourlyData.slice(-6);
      case '12h':
        return hourlyData.slice(-12);
      default:
        return hourlyData;
    }
  };
  
  const filteredData = getFilteredData();
  const currentAQI = filteredData[filteredData.length - 1]?.aqi || 0;
  const previousAQI = filteredData[filteredData.length - 2]?.aqi || 0;
  const trend = currentAQI - previousAQI;
  const avgAQI = Math.round(filteredData.reduce((sum, d) => sum + d.aqi, 0) / filteredData.length);
  const maxAQI = Math.max(...filteredData.map(d => d.aqi));
  const minAQI = Math.min(...filteredData.map(d => d.aqi));

  const TrendIcon = trend > 2 ? TrendingUp : trend < -2 ? TrendingDown : Minus;
  const trendColor = trend > 2 ? 'text-aqi-unhealthy' : trend < -2 ? 'text-aqi-good' : 'text-muted-foreground';

  return (
    <div className="glass-card-strong p-6 animate-slide-up-delay-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/20 animate-pulse-subtle">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">24-Hour AQI Trend</h3>
            <p className="text-xs text-muted-foreground">Hourly air quality readings</p>
          </div>
        </div>
        
        {/* Time range selector */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/30">
          {(['6h', '12h', '24h'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${
                timeRange === range
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>
      
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="text-center p-3 rounded-xl bg-secondary/20">
          <p className="text-xs text-muted-foreground mb-1">Current</p>
          <p className="text-lg font-bold text-primary">{currentAQI}</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-secondary/20">
          <p className="text-xs text-muted-foreground mb-1">Average</p>
          <p className="text-lg font-bold text-foreground">{avgAQI}</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-secondary/20">
          <p className="text-xs text-muted-foreground mb-1">Range</p>
          <p className="text-lg font-bold text-foreground">{minAQI}-{maxAQI}</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-secondary/20">
          <p className="text-xs text-muted-foreground mb-1">Trend</p>
          <div className={`flex items-center justify-center gap-1 ${trendColor}`}>
            <TrendIcon className="w-4 h-4" />
            <span className="text-lg font-bold">{Math.abs(trend)}</span>
          </div>
        </div>
      </div>
      
      {/* Chart */}
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={filteredData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="aqiStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(var(--aqi-good))" />
                <stop offset="50%" stopColor="hsl(var(--aqi-moderate))" />
                <stop offset="100%" stopColor="hsl(var(--aqi-unhealthy-sensitive))" />
              </linearGradient>
            </defs>
            
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsla(200, 20%, 30%, 0.3)" 
              vertical={false}
            />
            
            {/* Reference lines for AQI levels */}
            <ReferenceLine 
              y={50} 
              stroke="hsl(var(--aqi-good))" 
              strokeDasharray="5 5" 
              strokeOpacity={0.5}
            />
            <ReferenceLine 
              y={100} 
              stroke="hsl(var(--aqi-moderate))" 
              strokeDasharray="5 5" 
              strokeOpacity={0.5}
            />
            
            <XAxis 
              dataKey="time" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(200, 20%, 60%)', fontSize: 11 }}
              interval="preserveStartEnd"
              tickMargin={10}
            />
            
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(200, 20%, 60%)', fontSize: 11 }}
              domain={[0, 'dataMax + 20']}
              tickMargin={10}
            />
            
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ 
                stroke: 'hsl(var(--primary))', 
                strokeWidth: 1,
                strokeDasharray: '5 5'
              }}
            />
            
            <Area
              type="monotone"
              dataKey="aqi"
              stroke="url(#aqiStroke)"
              strokeWidth={3}
              fill="url(#aqiGradient)"
              animationDuration={1500}
              animationEasing="ease-out"
              dot={false}
              activeDot={{
                r: 6,
                fill: 'hsl(var(--primary))',
                stroke: 'hsl(var(--background))',
                strokeWidth: 2,
                className: 'animate-pulse-glow'
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-border/30">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-aqi-good" />
          <span className="text-xs text-muted-foreground">Good (0-50)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-aqi-moderate" />
          <span className="text-xs text-muted-foreground">Moderate (51-100)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-aqi-unhealthy-sensitive" />
          <span className="text-xs text-muted-foreground">Unhealthy* (101+)</span>
        </div>
      </div>
    </div>
  );
};

export default AQITrendChart;
