import { MoreHorizontal, Heart, AlertCircle, CheckCircle2, XCircle, Brain, Clock, Users, Activity } from 'lucide-react';
import { useMemo } from 'react';

interface HealthTipsCompactProps {
  aqiLevel: 'good' | 'moderate' | 'unhealthy' | 'hazardous';
  currentAqi?: number;
}

interface TipData {
  icon: React.ReactNode;
  text: string;
  priority: 'high' | 'medium' | 'low';
}

const getTipsForLevel = (level: string, aqi: number): TipData[] => {
  switch (level) {
    case 'good':
      return [
        { icon: <Activity className="w-4 h-4 text-aqi-good" />, text: 'Great day for outdoor activities', priority: 'low' },
        { icon: <CheckCircle2 className="w-4 h-4 text-aqi-good" />, text: 'Open windows to ventilate', priority: 'low' },
        { icon: <Heart className="w-4 h-4 text-aqi-good" />, text: 'Ideal conditions for exercise', priority: 'low' },
      ];
    case 'moderate':
      return [
        { icon: <AlertCircle className="w-4 h-4 text-aqi-moderate" />, text: 'Sensitive groups should limit outdoor time', priority: 'medium' },
        { icon: <Users className="w-4 h-4 text-aqi-moderate" />, text: 'Children & elderly stay cautious', priority: 'medium' },
        { icon: <Activity className="w-4 h-4 text-aqi-moderate" />, text: 'Reduce intense outdoor exercise', priority: 'low' },
      ];
    case 'unhealthy':
      return [
        { icon: <XCircle className="w-4 h-4 text-aqi-unhealthy-sensitive" />, text: 'Stay indoors when possible', priority: 'high' },
        { icon: <AlertCircle className="w-4 h-4 text-aqi-unhealthy-sensitive" />, text: 'Keep windows closed', priority: 'high' },
        { icon: <Heart className="w-4 h-4 text-aqi-unhealthy-sensitive" />, text: 'Wear N95 mask if going outside', priority: 'high' },
      ];
    case 'hazardous':
      return [
        { icon: <XCircle className="w-4 h-4 text-aqi-unhealthy" />, text: 'Avoid all outdoor activities', priority: 'high' },
        { icon: <AlertCircle className="w-4 h-4 text-aqi-unhealthy" />, text: 'Stay indoors with air purifier', priority: 'high' },
        { icon: <Heart className="w-4 h-4 text-aqi-unhealthy" />, text: 'Seek medical help if symptoms', priority: 'high' },
      ];
    default:
      return [];
  }
};

const getAIRecommendation = (level: string, aqi: number) => {
  if (level === 'good') {
    return {
      icon: <Brain className="w-4 h-4 text-aqi-good" />,
      title: 'AI Analysis',
      message: 'Air quality is excellent. Perfect for all outdoor activities.',
      confidence: 95,
      color: 'text-aqi-good',
      bgColor: 'bg-aqi-good/10',
      borderColor: 'border-aqi-good/30'
    };
  } else if (level === 'moderate') {
    return {
      icon: <Brain className="w-4 h-4 text-aqi-moderate" />,
      title: 'AI Analysis',
      message: 'Moderate air quality. Consider indoor alternatives for sensitive individuals.',
      confidence: 87,
      color: 'text-aqi-moderate',
      bgColor: 'bg-aqi-moderate/10',
      borderColor: 'border-aqi-moderate/30'
    };
  } else if (level === 'unhealthy') {
    return {
      icon: <Brain className="w-4 h-4 text-aqi-unhealthy-sensitive" />,
      title: 'AI Analysis',
      message: 'Unhealthy conditions detected. Limit exposure and use protection.',
      confidence: 92,
      color: 'text-aqi-unhealthy-sensitive',
      bgColor: 'bg-aqi-unhealthy-sensitive/10',
      borderColor: 'border-aqi-unhealthy-sensitive/30'
    };
  }
  return {
    icon: <Brain className="w-4 h-4 text-aqi-unhealthy" />,
    title: 'AI Alert',
    message: 'Hazardous conditions! Stay indoors and avoid all exposure.',
    confidence: 98,
    color: 'text-aqi-unhealthy',
    bgColor: 'bg-aqi-unhealthy/10',
    borderColor: 'border-aqi-unhealthy/30'
  };
};

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case 'high':
      return <span className="text-[9px] px-1.5 py-0.5 rounded bg-aqi-unhealthy/20 text-aqi-unhealthy font-medium">Important</span>;
    case 'medium':
      return <span className="text-[9px] px-1.5 py-0.5 rounded bg-aqi-moderate/20 text-aqi-moderate font-medium">Advisory</span>;
    default:
      return null;
  }
};

const getLevelConfig = (level: string) => {
  switch (level) {
    case 'good':
      return { label: 'Good', color: 'text-aqi-good', bgColor: 'bg-aqi-good/20' };
    case 'moderate':
      return { label: 'Moderate', color: 'text-aqi-moderate', bgColor: 'bg-aqi-moderate/20' };
    case 'unhealthy':
      return { label: 'Unhealthy', color: 'text-aqi-unhealthy-sensitive', bgColor: 'bg-aqi-unhealthy-sensitive/20' };
    case 'hazardous':
      return { label: 'Hazardous', color: 'text-aqi-unhealthy', bgColor: 'bg-aqi-unhealthy/20' };
    default:
      return { label: 'Unknown', color: 'text-muted-foreground', bgColor: 'bg-secondary/20' };
  }
};

const HealthTipsCompact = ({ aqiLevel, currentAqi = 0 }: HealthTipsCompactProps) => {
  const tips = useMemo(() => getTipsForLevel(aqiLevel, currentAqi), [aqiLevel, currentAqi]);
  const aiRecommendation = useMemo(() => getAIRecommendation(aqiLevel, currentAqi), [aqiLevel, currentAqi]);
  const levelConfig = getLevelConfig(aqiLevel);

  return (
      <div className="dashboard-card p-5 h-full min-h-[320px] flex flex-col overflow-hidden">
       {/* Background gradient */}
       <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-accent to-primary" />
       
       <div className="relative flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
           <div className="p-1.5 rounded-lg bg-primary/10">
             <Heart className="w-4 h-4 text-primary" />
           </div>
           <h3 className="text-sm font-semibold text-foreground/90">Health Tips</h3>
        </div>
        <button className="p-1 hover:bg-secondary/50 rounded-lg transition-colors">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Current Level Badge */}
       <div className="relative flex items-center gap-2 mb-3">
         <span className={`text-xs px-2.5 py-1 rounded-lg ${levelConfig.bgColor} ${levelConfig.color} font-semibold border border-white/5`}>
          {levelConfig.label} Air Quality
        </span>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>Updated now</span>
        </div>
      </div>

      {/* AI Recommendation Card */}
       <div className={`relative rounded-xl p-3 mb-3 ${aiRecommendation.bgColor} border ${aiRecommendation.borderColor} backdrop-blur-sm`}>
        <div className="flex items-start gap-2">
           <div className="p-1 rounded-lg bg-background/30">
             {aiRecommendation.icon}
           </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-semibold ${aiRecommendation.color}`}>
                {aiRecommendation.title}
              </span>
               <span className="text-[9px] text-muted-foreground font-medium tabular-nums">
                {aiRecommendation.confidence}% confidence
              </span>
            </div>
            <p className="text-xs text-foreground leading-relaxed">
              {aiRecommendation.message}
            </p>
          </div>
        </div>
      </div>

      {/* Tips List */}
       <div className="relative flex-1 space-y-2">
        {tips.map((tip, index) => (
          <div 
            key={index} 
             className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-secondary/30 border border-white/5 hover:bg-secondary/40 hover:border-white/10 transition-all duration-200"
          >
            <div className="flex items-center gap-2.5">
               <div className="p-1 rounded-lg bg-background/40">
                 {tip.icon}
               </div>
              <span className="text-xs text-foreground">{tip.text}</span>
            </div>
            {getPriorityBadge(tip.priority)}
          </div>
        ))}
      </div>

      {/* Sensitive Groups Warning */}
      {(aqiLevel === 'unhealthy' || aqiLevel === 'hazardous') && (
         <div className="relative mt-3 pt-3 border-t border-white/5">
           <div className="flex items-center gap-2 text-[10px] p-2 rounded-lg bg-aqi-unhealthy-sensitive/10">
            <Users className="w-3.5 h-3.5 text-aqi-unhealthy-sensitive" />
            <span className="text-muted-foreground">
              <span className="text-aqi-unhealthy-sensitive font-medium">At Risk:</span> Children, elderly, and those with respiratory conditions
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthTipsCompact;