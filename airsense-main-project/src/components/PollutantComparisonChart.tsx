import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Droplets, Cloud, Sparkles, BarChart2 } from 'lucide-react';

interface PollutantData {
  time: string;
  hour: number;
  pm25: number;
  pm10: number;
  o3: number;
}

// Generate mock 24-hour pollutant data
const generatePollutantData = (): PollutantData[] => {
  const data: PollutantData[] = [];
  const now = new Date();

  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
    const timeOfDay = hour.getHours();
    
    // Simulate realistic patterns - higher during rush hours
    const rushHourFactor = (timeOfDay >= 7 && timeOfDay <= 9) || (timeOfDay >= 17 && timeOfDay <= 19) ? 1.3 : 1;
    const nightFactor = timeOfDay >= 22 || timeOfDay <= 5 ? 0.7 : 1;
    
    data.push({
      time: hour.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
      hour: timeOfDay,
      pm25: Math.round((25 + Math.random() * 20) * rushHourFactor * nightFactor),
      pm10: Math.round((40 + Math.random() * 25) * rushHourFactor * nightFactor),
      o3: Math.round((20 + Math.sin(timeOfDay / 3) * 15 + Math.random() * 10) * (timeOfDay >= 10 && timeOfDay <= 16 ? 1.4 : 1)),
    });
  }

  return data;
};

const pollutantData = generatePollutantData();

const pollutantConfig = {
  pm25: {
    name: 'PM2.5',
    color: 'hsl(var(--primary))',
    icon: Droplets,
    unit: 'µg/m³',
    description: 'Fine particles',
  },
  pm10: {
    name: 'PM10',
    color: 'hsl(var(--accent))',
    icon: Cloud,
    unit: 'µg/m³',
    description: 'Coarse particles',
  },
  o3: {
    name: 'O₃',
    color: 'hsl(var(--aqi-moderate))',
    icon: Sparkles,
    unit: 'ppb',
    description: 'Ground-level ozone',
  },
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-4 min-w-[180px] border border-border/50">
        <p className="text-sm font-medium text-foreground mb-3 pb-2 border-b border-border/30">
          {label}
        </p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => {
            const config = pollutantConfig[entry.dataKey as keyof typeof pollutantConfig];
            return (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-xs text-muted-foreground">{config.name}</span>
                </div>
                <span className="text-sm font-semibold" style={{ color: entry.color }}>
                  {entry.value} <span className="text-xs font-normal text-muted-foreground">{config.unit}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload, activeKeys, onToggle }: any) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 mt-4 pt-4 border-t border-border/30">
      {payload.map((entry: any, index: number) => {
        const config = pollutantConfig[entry.dataKey as keyof typeof pollutantConfig];
        const isActive = activeKeys.includes(entry.dataKey);
        const Icon = config.icon;
        
        return (
          <button
            key={index}
            onClick={() => onToggle(entry.dataKey)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-300 ${
              isActive
                ? 'bg-secondary/50'
                : 'opacity-40 hover:opacity-70'
            }`}
          >
            <div
              className="p-1 rounded-md"
              style={{ backgroundColor: `${entry.color}20` }}
            >
              <Icon className="w-3 h-3" style={{ color: entry.color }} />
            </div>
            <span className="text-xs font-medium text-foreground">{config.name}</span>
          </button>
        );
      })}
    </div>
  );
};

type ViewMode = 'line' | 'area';

const PollutantComparisonChart = () => {
  const [activeKeys, setActiveKeys] = useState<string[]>(['pm25', 'pm10', 'o3']);
  const [viewMode, setViewMode] = useState<ViewMode>('line');

  const togglePollutant = (key: string) => {
    setActiveKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // Calculate stats for each pollutant
  const stats = Object.entries(pollutantConfig).map(([key, config]) => {
    const values = pollutantData.map((d) => d[key as keyof PollutantData] as number);
    const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const current = values[values.length - 1];
    
    return { key, ...config, avg, max, min, current };
  });

  return (
    <div className="glass-card-strong p-6 animate-slide-up-delay-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent/20 animate-pulse-subtle">
            <BarChart2 className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Pollutant Comparison</h3>
            <p className="text-xs text-muted-foreground">24-hour trends for PM2.5, PM10 & O₃</p>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isActive = activeKeys.includes(stat.key);
          
          return (
            <div
              key={stat.key}
              className={`p-4 rounded-xl transition-all duration-300 cursor-pointer group ${
                isActive ? 'bg-secondary/30' : 'bg-secondary/10 opacity-50'
              }`}
              onClick={() => togglePollutant(stat.key)}
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="p-1.5 rounded-lg transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <Icon className="w-4 h-4" style={{ color: stat.color }} />
                </div>
                <span className="text-sm font-medium text-foreground">{stat.name}</span>
              </div>
              
              <div className="space-y-1">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold" style={{ color: stat.color }}>
                    {stat.current}
                  </span>
                  <span className="text-xs text-muted-foreground">{stat.unit}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Avg: {stat.avg}</span>
                  <span>•</span>
                  <span>{stat.min}-{stat.max}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={pollutantData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              {Object.entries(pollutantConfig).map(([key, config]) => (
                <linearGradient key={key} id={`gradient-${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={config.color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={config.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsla(200, 20%, 30%, 0.3)"
              vertical={false}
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
              tickMargin={10}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: 'hsl(var(--muted-foreground))',
                strokeWidth: 1,
                strokeDasharray: '5 5',
              }}
            />

            {activeKeys.includes('pm25') && (
              <Line
                type="monotone"
                dataKey="pm25"
                name="PM2.5"
                stroke={pollutantConfig.pm25.color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 5,
                  fill: pollutantConfig.pm25.color,
                  stroke: 'hsl(var(--background))',
                  strokeWidth: 2,
                }}
                animationDuration={1200}
                animationEasing="ease-out"
              />
            )}

            {activeKeys.includes('pm10') && (
              <Line
                type="monotone"
                dataKey="pm10"
                name="PM10"
                stroke={pollutantConfig.pm10.color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 5,
                  fill: pollutantConfig.pm10.color,
                  stroke: 'hsl(var(--background))',
                  strokeWidth: 2,
                }}
                animationDuration={1200}
                animationEasing="ease-out"
                animationBegin={200}
              />
            )}

            {activeKeys.includes('o3') && (
              <Line
                type="monotone"
                dataKey="o3"
                name="O₃"
                stroke={pollutantConfig.o3.color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 5,
                  fill: pollutantConfig.o3.color,
                  stroke: 'hsl(var(--background))',
                  strokeWidth: 2,
                }}
                animationDuration={1200}
                animationEasing="ease-out"
                animationBegin={400}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive legend */}
      <CustomLegend
        payload={Object.entries(pollutantConfig).map(([key, config]) => ({
          dataKey: key,
          color: config.color,
        }))}
        activeKeys={activeKeys}
        onToggle={togglePollutant}
      />
    </div>
  );
};

export default PollutantComparisonChart;
