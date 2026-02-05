import { Heart, Wind, Home, Bike, AlertCircle, Shield, Sparkles, Activity } from 'lucide-react';

interface HealthTipsProps {
  aqiLevel: 'good' | 'moderate' | 'unhealthy' | 'hazardous';
}

const tips = {
  good: [
    { icon: Bike, text: 'Great day for outdoor activities', animation: 'animate-bounce-subtle' },
    { icon: Wind, text: 'Open windows to ventilate', animation: 'animate-pulse-subtle' },
    { icon: Sparkles, text: 'Ideal conditions for exercise', animation: 'animate-twinkle' },
  ],
  moderate: [
    { icon: AlertCircle, text: 'Sensitive groups should reduce prolonged outdoor exertion', animation: 'animate-pulse-subtle' },
    { icon: Shield, text: 'Air quality is acceptable', animation: '' },
    { icon: Activity, text: 'Most people can enjoy outdoor activities', animation: 'animate-bounce-subtle' },
  ],
  unhealthy: [
    { icon: Home, text: 'Limit outdoor activities', animation: 'animate-pulse-subtle' },
    { icon: Wind, text: 'Keep windows closed', animation: '' },
    { icon: Shield, text: 'Use air purifiers indoors', animation: 'animate-pulse-subtle' },
  ],
  hazardous: [
    { icon: Home, text: 'Stay indoors', animation: 'animate-pulse-warning' },
    { icon: AlertCircle, text: 'Avoid all outdoor activities', animation: 'animate-shake' },
    { icon: Shield, text: 'Wear N95 mask if going outside', animation: '' },
  ],
};

const levelColors = {
  good: 'hsl(var(--aqi-good))',
  moderate: 'hsl(var(--aqi-moderate))',
  unhealthy: 'hsl(var(--aqi-unhealthy))',
  hazardous: 'hsl(var(--aqi-hazardous))',
};

const levelGradients = {
  good: 'from-aqi-good/20 to-transparent',
  moderate: 'from-aqi-moderate/20 to-transparent',
  unhealthy: 'from-aqi-unhealthy/20 to-transparent',
  hazardous: 'from-aqi-hazardous/20 to-transparent',
};

const HealthTips = ({ aqiLevel }: HealthTipsProps) => {
  const currentTips = tips[aqiLevel];
  const color = levelColors[aqiLevel];

  return (
    <div className="glass-card-strong p-6 animate-slide-up-delay-3 overflow-hidden relative">
      {/* Background gradient accent */}
      <div 
        className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-30 bg-gradient-to-br ${levelGradients[aqiLevel]}`}
      />
      
      <div className="flex items-center gap-3 mb-5 relative">
        <div 
          className="p-2.5 rounded-xl transition-all duration-300 animate-pulse-subtle"
          style={{ backgroundColor: `${color}20` }}
        >
          <Heart className="w-5 h-5" style={{ color }} />
        </div>
        <div>
          <h3 className="font-semibold text-lg">Health Recommendations</h3>
          <p className="text-xs text-muted-foreground capitalize">{aqiLevel} air quality</p>
        </div>
      </div>
      
      <div className="space-y-3 relative">
        {currentTips.map((tip, index) => (
          <div 
            key={index}
            className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 transition-all duration-300 hover:bg-secondary/50 hover:translate-x-1 hover:shadow-md group cursor-default"
            style={{ 
              animationDelay: `${index * 100}ms`,
            }}
          >
            <div 
              className={`p-2.5 rounded-xl transition-all duration-300 group-hover:scale-110 ${tip.animation}`}
              style={{ backgroundColor: `${color}20` }}
            >
              <tip.icon className="w-4 h-4 transition-transform duration-300" style={{ color }} />
            </div>
            <span className="text-sm text-foreground flex-1">{tip.text}</span>
            <div 
              className="w-1.5 h-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
              style={{ backgroundColor: color }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default HealthTips;
