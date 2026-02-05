import { Wind, Droplets, Cloud, Flame, AlertTriangle, Sparkles } from 'lucide-react';

interface PollutantCardProps {
  name: string;
  value: number;
  unit: string;
  description: string;
  level: 'good' | 'moderate' | 'unhealthy' | 'hazardous';
  delay?: number;
}

const icons: Record<string, typeof Wind> = {
  'PM2.5': Droplets,
  'PM10': Cloud,
  'O₃': Sparkles,
  'NO₂': Flame,
  'SO₂': AlertTriangle,
  'CO': Wind,
};

const levelColors = {
  good: 'hsl(var(--aqi-good))',
  moderate: 'hsl(var(--aqi-moderate))',
  unhealthy: 'hsl(var(--aqi-unhealthy))',
  hazardous: 'hsl(var(--aqi-hazardous))',
};

const PollutantCard = ({ name, value, unit, description, level, delay = 0 }: PollutantCardProps) => {
  const Icon = icons[name] || Wind;
  const color = levelColors[level];

  return (
    <div 
      className="glass-card p-5 group hover:scale-[1.02] transition-all duration-300 animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div 
          className="p-2.5 rounded-xl transition-all duration-300 group-hover:scale-110"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold" style={{ color }}>
            {value}
          </span>
          <span className="text-xs text-muted-foreground ml-1">{unit}</span>
        </div>
      </div>
      
      <h3 className="font-semibold text-foreground mb-1">{name}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
      
      {/* Progress bar */}
      <div className="mt-4 h-1.5 bg-secondary/50 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ 
            width: `${Math.min((value / 100) * 100, 100)}%`,
            background: `linear-gradient(90deg, ${color}, ${color}cc)`
          }}
        />
      </div>
    </div>
  );
};

export default PollutantCard;
