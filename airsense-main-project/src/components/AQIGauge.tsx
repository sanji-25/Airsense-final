import { useMemo } from 'react';
import { Activity, Wind, Sparkles, AlertTriangle, Skull, Leaf } from 'lucide-react';

interface AQIGaugeProps {
  value: number;
  size?: number;
}

const getAQILevel = (value: number) => {
  if (value <= 50) return { label: 'Good', color: 'hsl(var(--aqi-good))', icon: Leaf };
  if (value <= 100) return { label: 'Moderate', color: 'hsl(var(--aqi-moderate))', icon: Wind };
  if (value <= 150) return { label: 'Unhealthy for Sensitive', color: 'hsl(var(--aqi-unhealthy-sensitive))', icon: Activity };
  if (value <= 200) return { label: 'Unhealthy', color: 'hsl(var(--aqi-unhealthy))', icon: AlertTriangle };
  if (value <= 300) return { label: 'Very Unhealthy', color: 'hsl(var(--aqi-very-unhealthy))', icon: Skull };
  return { label: 'Hazardous', color: 'hsl(var(--aqi-hazardous))', icon: Skull };
};

const AQIGauge = ({ value, size = 200 }: AQIGaugeProps) => {
  const level = useMemo(() => getAQILevel(value), [value]);
  const percentage = Math.min(value / 500, 1);
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference * (1 - percentage * 0.75);
  const LevelIcon = level.icon;

  return (
    <div className="relative flex items-center justify-center group" style={{ width: size, height: size }}>
      {/* Outer glow ring */}
      <div 
        className="absolute inset-[-20px] rounded-full opacity-20 blur-2xl transition-all duration-1000 animate-pulse-ring"
        style={{ background: `radial-gradient(circle, ${level.color}, transparent 70%)` }}
      />
      
      {/* Rotating accent ring */}
      <div 
        className="absolute inset-[-8px] rounded-full animate-spin-slow"
        style={{ 
          background: `conic-gradient(from 0deg, transparent 0%, ${level.color}40 25%, transparent 50%, ${level.color}40 75%, transparent 100%)`,
        }}
      />
      
      {/* Background glow */}
      <div 
        className="absolute inset-0 rounded-full blur-3xl opacity-30 animate-pulse-glow"
        style={{ background: level.color }}
      />
      
      {/* SVG Gauge */}
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 200 200"
        className="transform -rotate-[135deg] relative z-10"
      >
        {/* Background arc with subtle pattern */}
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="hsla(200, 30%, 20%, 0.5)"
          strokeWidth="12"
          strokeDasharray={`${circumference * 0.75} ${circumference}`}
          strokeLinecap="round"
        />
        
        {/* Tick marks */}
        {[...Array(8)].map((_, i) => (
          <line
            key={i}
            x1="100"
            y1="12"
            x2="100"
            y2="20"
            stroke="hsla(180, 20%, 95%, 0.2)"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${i * 33.75} 100 100)`}
          />
        ))}
        
        {/* Gradient definition */}
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--aqi-good))" />
            <stop offset="25%" stopColor="hsl(var(--aqi-moderate))" />
            <stop offset="50%" stopColor="hsl(var(--aqi-unhealthy-sensitive))" />
            <stop offset="75%" stopColor="hsl(var(--aqi-unhealthy))" />
            <stop offset="100%" stopColor="hsl(var(--aqi-hazardous))" />
          </linearGradient>
          
          {/* Glow filter */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Value arc with glow */}
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          filter="url(#glow)"
        />
        
        {/* Animated endpoint dot */}
        <circle
          cx="100"
          cy="20"
          r="6"
          fill={level.color}
          className="animate-pulse-glow"
          style={{
            transformOrigin: '100px 100px',
            transform: `rotate(${percentage * 270}deg)`,
            transition: 'transform 1s ease-out',
          }}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        {/* Level icon */}
        <div 
          className="mb-2 p-2 rounded-full transition-all duration-500 animate-bounce-subtle"
          style={{ backgroundColor: `${level.color}20` }}
        >
          <LevelIcon className="w-5 h-5" style={{ color: level.color }} />
        </div>
        
        {/* AQI Value with counter animation */}
        <span 
          className="text-5xl font-bold transition-all duration-500 group-hover:scale-110"
          style={{ color: level.color }}
        >
          {value}
        </span>
        <span className="text-sm text-muted-foreground mt-1">AQI</span>
        
        {/* Level badge */}
        <span 
          className="text-xs font-medium mt-3 px-4 py-1.5 rounded-full transition-all duration-500 group-hover:scale-105 group-hover:shadow-lg"
          style={{ 
            backgroundColor: `${level.color}20`,
            color: level.color,
            boxShadow: `0 0 20px ${level.color}30`
          }}
        >
          {level.label}
        </span>
      </div>
      
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-full">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-particle-rise"
            style={{
              backgroundColor: level.color,
              left: `${30 + i * 15}%`,
              bottom: '20%',
              animationDelay: `${i * 0.5}s`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default AQIGauge;
