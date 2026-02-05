import { Droplets, Wind, Thermometer, CloudRain, MoreHorizontal, TrendingUp, TrendingDown, Minus, Activity, AlertTriangle } from 'lucide-react';
import { useMemo } from 'react';

interface EnvironmentalDataProps {
  pm25: number;
  wind: number;
  temperature: number;
  humidity: number;
  location?: string;
}

const getPM25Status = (value: number) => {
  if (value <= 12) return { label: 'Excellent', color: 'text-aqi-good', bgColor: 'bg-aqi-good/20', trend: 'down' };
  if (value <= 35) return { label: 'Good', color: 'text-aqi-good', bgColor: 'bg-aqi-good/20', trend: 'stable' };
  if (value <= 55) return { label: 'Moderate', color: 'text-aqi-moderate', bgColor: 'bg-aqi-moderate/20', trend: 'up' };
  if (value <= 150) return { label: 'Unhealthy', color: 'text-aqi-unhealthy-sensitive', bgColor: 'bg-aqi-unhealthy-sensitive/20', trend: 'up' };
  return { label: 'Hazardous', color: 'text-aqi-unhealthy', bgColor: 'bg-aqi-unhealthy/20', trend: 'up' };
};

const getWindStatus = (value: number) => {
  if (value <= 5) return { label: 'Calm', color: 'text-muted-foreground', effect: 'Poor dispersion' };
  if (value <= 15) return { label: 'Light', color: 'text-aqi-good', effect: 'Good dispersion' };
  if (value <= 25) return { label: 'Moderate', color: 'text-aqi-moderate', effect: 'Strong dispersion' };
  return { label: 'Strong', color: 'text-primary', effect: 'Excellent dispersion' };
};

const getTempStatus = (value: number) => {
  if (value <= 10) return { label: 'Cold', color: 'text-blue-400', icon: '❄️' };
  if (value <= 20) return { label: 'Cool', color: 'text-aqi-good', icon: '🌤️' };
  if (value <= 28) return { label: 'Warm', color: 'text-aqi-moderate', icon: '☀️' };
  return { label: 'Hot', color: 'text-aqi-unhealthy-sensitive', icon: '🔥' };
};

const getHumidityStatus = (value: number) => {
  if (value <= 30) return { label: 'Dry', color: 'text-aqi-moderate', impact: 'May irritate airways' };
  if (value <= 60) return { label: 'Optimal', color: 'text-aqi-good', impact: 'Comfortable' };
  if (value <= 80) return { label: 'Humid', color: 'text-aqi-moderate', impact: 'Feels muggy' };
  return { label: 'Very Humid', color: 'text-aqi-unhealthy-sensitive', impact: 'Oppressive' };
};

const TrendIcon = ({ trend }: { trend: string }) => {
  if (trend === 'up') return <TrendingUp className="w-3 h-3 text-aqi-unhealthy-sensitive" />;
  if (trend === 'down') return <TrendingDown className="w-3 h-3 text-aqi-good" />;
  return <Minus className="w-3 h-3 text-muted-foreground" />;
};

const EnvironmentalData = ({ pm25, wind, temperature, humidity, location }: EnvironmentalDataProps) => {
  const pm25Status = useMemo(() => getPM25Status(pm25), [pm25]);
  const windStatus = useMemo(() => getWindStatus(wind), [wind]);
  const tempStatus = useMemo(() => getTempStatus(temperature), [temperature]);
  const humidityStatus = useMemo(() => getHumidityStatus(humidity), [humidity]);

  // Calculate overall environmental score (0-100)
  const envScore = useMemo(() => {
    const pm25Score = Math.max(0, 100 - (pm25 / 150) * 100);
    const windScore = Math.min(100, (wind / 20) * 100);
    const humidityScore = humidity >= 30 && humidity <= 60 ? 100 : Math.max(0, 100 - Math.abs(humidity - 45));
    return Math.round((pm25Score * 0.5 + windScore * 0.3 + humidityScore * 0.2));
  }, [pm25, wind, humidity]);

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-aqi-good';
    if (score >= 50) return 'text-aqi-moderate';
    if (score >= 30) return 'text-aqi-unhealthy-sensitive';
    return 'text-aqi-unhealthy';
  };

  return (
      <div className="dashboard-card p-5 h-full min-h-[320px] flex flex-col overflow-hidden" key={location}>
       {/* Subtle gradient overlay */}
       <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-primary to-accent" />
       
       <div className="relative flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
           <div className="p-1.5 rounded-lg bg-primary/10">
             <Activity className="w-4 h-4 text-primary" />
           </div>
           <h3 className="text-sm font-semibold text-foreground/90">Environmental Data</h3>
        </div>
        <button className="p-1 hover:bg-secondary/50 rounded-lg transition-colors">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Location & Environmental Score */}
       <div className="relative flex items-center justify-between mb-4 pb-3 border-b border-white/5">
        {location && (
          <span className="text-xs text-muted-foreground">📍 {location}</span>
        )}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Env Score:</span>
           <span className={`text-sm font-bold tabular-nums ${getScoreColor(envScore)}`}>{envScore}/100</span>
        </div>
      </div>

      {/* Data Grid with animations */}
       <div className="relative grid grid-cols-2 gap-2.5 flex-1 animate-[fadeIn_0.4s_ease-out]">
        {/* PM 2.5 */}
         <div className={`rounded-xl p-3 ${pm25Status.bgColor} border border-white/5 hover:border-white/10 transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm`}>
          <div className="flex items-center justify-between mb-2">
             <div className="w-8 h-8 rounded-lg bg-background/60 flex items-center justify-center backdrop-blur-sm">
              <Droplets className={`w-4 h-4 ${pm25Status.color}`} />
            </div>
            <TrendIcon trend={pm25Status.trend} />
          </div>
           <p className={`text-xl font-bold tabular-nums ${pm25Status.color} transition-all duration-300`}>
             <span className="inline-block">{pm25.toFixed(1)}</span>
            <span className="text-xs font-normal text-muted-foreground ml-1">µg/m³</span>
          </p>
          <div className="flex items-center justify-between mt-1">
             <p className="text-[10px] text-muted-foreground font-medium">PM 2.5</p>
            <span className={`text-[10px] font-medium ${pm25Status.color}`}>{pm25Status.label}</span>
          </div>
        </div>

        {/* Wind */}
         <div className="rounded-xl p-3 bg-secondary/30 border border-white/5 hover:border-white/10 transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
             <div className="w-8 h-8 rounded-lg bg-background/60 flex items-center justify-center backdrop-blur-sm">
              <Wind className={`w-4 h-4 ${windStatus.color}`} />
            </div>
            <span className="text-[9px] text-muted-foreground">{windStatus.effect}</span>
          </div>
           <p className={`text-xl font-bold tabular-nums ${windStatus.color}`}>
            {wind.toFixed(1)}
            <span className="text-xs font-normal text-muted-foreground ml-1">km/h</span>
          </p>
          <div className="flex items-center justify-between mt-1">
             <p className="text-[10px] text-muted-foreground font-medium">Wind</p>
            <span className={`text-[10px] font-medium ${windStatus.color}`}>{windStatus.label}</span>
          </div>
        </div>

        {/* Temperature */}
         <div className="rounded-xl p-3 bg-secondary/30 border border-white/5 hover:border-white/10 transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
             <div className="w-8 h-8 rounded-lg bg-background/60 flex items-center justify-center backdrop-blur-sm">
              <Thermometer className={`w-4 h-4 ${tempStatus.color}`} />
            </div>
            <span className="text-base">{tempStatus.icon}</span>
          </div>
           <p className={`text-xl font-bold tabular-nums ${tempStatus.color}`}>
            {temperature.toFixed(2)}°C
          </p>
          <div className="flex items-center justify-between mt-1">
             <p className="text-[10px] text-muted-foreground font-medium">Temperature</p>
            <span className={`text-[10px] font-medium ${tempStatus.color}`}>{tempStatus.label}</span>
          </div>
        </div>

        {/* Humidity */}
         <div className="rounded-xl p-3 bg-secondary/30 border border-white/5 hover:border-white/10 transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
             <div className="w-8 h-8 rounded-lg bg-background/60 flex items-center justify-center backdrop-blur-sm">
              <CloudRain className={`w-4 h-4 ${humidityStatus.color}`} />
            </div>
            <span className="text-[9px] text-muted-foreground">{humidityStatus.impact}</span>
          </div>
           <p className={`text-xl font-bold tabular-nums ${humidityStatus.color}`}>
            {humidity.toFixed(2)}%
          </p>
          <div className="flex items-center justify-between mt-1">
             <p className="text-[10px] text-muted-foreground font-medium">Humidity</p>
            <span className={`text-[10px] font-medium ${humidityStatus.color}`}>{humidityStatus.label}</span>
          </div>
        </div>
      </div>

      {/* AI Prediction Note */}
      {pm25 > 35 && (
         <div className="relative mt-3 pt-3 border-t border-white/5 flex items-center gap-2 px-2 py-1.5 rounded-lg bg-aqi-moderate/10">
           <AlertTriangle className="w-3.5 h-3.5 text-aqi-moderate flex-shrink-0" />
           <span className="text-[10px] text-foreground/80">
             <span className="text-aqi-moderate font-semibold">AI Prediction:</span> PM2.5 may increase in 2-4 hours
          </span>
        </div>
      )}
    </div>
  );
};

export default EnvironmentalData;