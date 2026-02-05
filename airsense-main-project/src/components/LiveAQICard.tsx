import { MoreHorizontal } from 'lucide-react';

interface LiveAQICardProps {
  aqi: number;
  location: string;
}

const getAQIInfo = (value: number) => {
   if (value <= 50) return { label: 'Good', color: 'hsl(var(--aqi-good))', emoji: '😊', bgColor: 'bg-aqi-good/20', glowColor: 'shadow-aqi-good/30' };
   if (value <= 100) return { label: 'Moderate', color: 'hsl(var(--aqi-moderate))', emoji: '😐', bgColor: 'bg-aqi-moderate/20', glowColor: 'shadow-aqi-moderate/30' };
   if (value <= 150) return { label: 'Unhealthy For Sensitive Groups', color: 'hsl(var(--aqi-unhealthy-sensitive))', emoji: '😷', bgColor: 'bg-aqi-unhealthy-sensitive/20', glowColor: 'shadow-aqi-unhealthy-sensitive/30' };
   if (value <= 200) return { label: 'Unhealthy', color: 'hsl(var(--aqi-unhealthy))', emoji: '🤢', bgColor: 'bg-aqi-unhealthy/20', glowColor: 'shadow-aqi-unhealthy/30' };
   if (value <= 300) return { label: 'Very Unhealthy', color: 'hsl(var(--aqi-very-unhealthy))', emoji: '🤮', bgColor: 'bg-aqi-very-unhealthy/20', glowColor: 'shadow-aqi-very-unhealthy/30' };
   return { label: 'Hazardous', color: 'hsl(var(--aqi-hazardous))', emoji: '☠️', bgColor: 'bg-aqi-hazardous/20', glowColor: 'shadow-aqi-hazardous/30' };
};

const LiveAQICard = ({ aqi, location }: LiveAQICardProps) => {
  const info = getAQIInfo(aqi);

  return (
      <div className="dashboard-card p-5 h-full min-h-[280px] overflow-hidden flex flex-col">
       {/* Ambient glow */}
       <div 
         className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-20 transition-all duration-700"
         style={{ background: info.color }}
       />
       
       <div className="relative flex items-center justify-between mb-4">
         <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-aqi-good animate-pulse" />
           <h3 className="text-xs font-semibold text-foreground/80 tracking-wider uppercase">Live AQI Index</h3>
         </div>
        <button className="p-1 hover:bg-secondary/50 rounded-lg transition-colors">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

       <div className="relative flex items-center justify-between text-xs text-muted-foreground mb-6">
        <span>US AQI</span>
         <span className="px-2 py-0.5 rounded-full bg-secondary/50 text-[10px] font-medium transition-all duration-300">{location}</span>
      </div>

        <div className="relative flex items-center justify-between flex-1">
        <div 
           className="text-7xl font-bold transition-all duration-500 ease-out tracking-tight"
          style={{ color: info.color }}
          key={aqi}
        >
          <span className="inline-block animate-[fadeInUp_0.4s_ease-out]">{aqi}</span>
        </div>
        
        <div className="text-center">
          <div 
             className={`w-18 h-18 rounded-2xl flex items-center justify-center text-3xl mb-2 ${info.bgColor} transition-all duration-500 ease-out backdrop-blur-sm border border-white/5`}
             style={{ 
               width: '4.5rem', 
               height: '4.5rem',
               boxShadow: `0 8px 32px -8px ${info.color}40`
             }}
            key={`emoji-${aqi}`}
          >
            <span className="animate-[bounceIn_0.5s_ease-out]">{info.emoji}</span>
          </div>
          <p 
             className="text-[11px] font-semibold text-center max-w-[100px] leading-tight transition-all duration-300"
            style={{ color: info.color }}
          >
            {info.label}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LiveAQICard;
