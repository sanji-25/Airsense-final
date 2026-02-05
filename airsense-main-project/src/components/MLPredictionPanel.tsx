 import { useState, useEffect } from 'react';
 import { Brain, TrendingUp, TrendingDown, Minus, Clock, Activity, BarChart3, RefreshCw, Loader2, AlertCircle, Sparkles, Gauge, Zap, Target, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
 import { Database } from 'lucide-react';
 import { supabase } from '@/integrations/supabase/client';
 import { toast } from 'sonner';
 
 interface HourlyPrediction {
   hour: number;
   aqi: number;
   confidence: number;
   trend: 'improving' | 'stable' | 'worsening';
 }
 
 interface DailyPrediction {
   day: string;
   avgAqi: number;
   minAqi: number;
   maxAqi: number;
   confidence: number;
 }
 
 interface MLIndicator {
   name: string;
   value: number;
   signal: 'bullish' | 'bearish' | 'neutral';
   description: string;
 }
 
 interface FeatureImportance {
   feature: string;
   importance: number;
   impact: 'positive' | 'negative' | 'neutral';
 }
 
 interface AnomalyDetection {
   isAnomaly: boolean;
   severity: 'low' | 'medium' | 'high' | null;
   message: string;
   zScore: number;
 }
 
 interface PredictionResult {
   hourlyForecast: HourlyPrediction[];
   dailyForecast: DailyPrediction[];
   peakPollutionHour: number;
   bestAirQualityHour: number;
   overallTrend: 'improving' | 'stable' | 'worsening';
   confidenceScore: number;
   modelInfo: {
     name: string;
     version: string;
     accuracy: number;
   };
   mlIndicators: MLIndicator[];
   featureImportance: FeatureImportance[];
   anomalyDetection: AnomalyDetection;
   volatility: { current: number; average: number; trend: 'increasing' | 'decreasing' | 'stable' };
   momentum: { shortTerm: number; longTerm: number; divergence: boolean };
 }
 
 interface MLPredictionPanelProps {
   currentAQI: number;
   pm25: number;
   temperature: number;
   humidity: number;
   windSpeed: number;
   location: string;
 }
 
 const getAQIColor = (aqi: number): string => {
   if (aqi <= 50) return 'text-aqi-good';
   if (aqi <= 100) return 'text-aqi-moderate';
   if (aqi <= 150) return 'text-aqi-sensitive';
   if (aqi <= 200) return 'text-aqi-unhealthy';
   return 'text-aqi-hazardous';
 };
 
 const getAQIBgColor = (aqi: number): string => {
   if (aqi <= 50) return 'bg-aqi-good';
   if (aqi <= 100) return 'bg-aqi-moderate';
   if (aqi <= 150) return 'bg-aqi-sensitive';
   if (aqi <= 200) return 'bg-aqi-unhealthy';
   return 'bg-aqi-hazardous';
 };
 
 const TrendIcon = ({ trend }: { trend: 'improving' | 'stable' | 'worsening' }) => {
   switch (trend) {
     case 'improving':
       return <TrendingDown className="w-4 h-4 text-aqi-good" />;
     case 'worsening':
       return <TrendingUp className="w-4 h-4 text-aqi-unhealthy" />;
     default:
       return <Minus className="w-4 h-4 text-muted-foreground" />;
   }
 };
 
 const formatHour = (hour: number): string => {
   if (hour === 0) return '12 AM';
   if (hour === 12) return '12 PM';
   if (hour < 12) return `${hour} AM`;
   return `${hour - 12} PM`;
 };
 
 const MLPredictionPanel = ({ currentAQI, pm25, temperature, humidity, windSpeed, location }: MLPredictionPanelProps) => {
   const [prediction, setPrediction] = useState<PredictionResult | null>(null);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [showAdvanced, setShowAdvanced] = useState(false);
   const [historyCount, setHistoryCount] = useState(0);
 
   const fetchPrediction = async () => {
     setIsLoading(true);
     setError(null);
 
     try {
       // First, fetch historical data for this location
       const { data: historyData } = await supabase.functions.invoke('get-aqi-history', {
         body: { location, hours: 48 },
       });
 
       const historicalData = historyData?.history?.map((h: { aqi: number }) => h.aqi) || [];
       setHistoryCount(historicalData.length);
 
       // Now run prediction with real historical data
       const { data, error: fnError } = await supabase.functions.invoke('aqi-predict', {
         body: { 
           currentAQI, 
           pm25, 
           temperature, 
           humidity, 
           windSpeed, 
           location,
           historicalData,
         },
       });
 
       if (fnError) throw new Error(fnError.message);
       if (data.error) throw new Error(data.error);
 
       setPrediction(data);
       
       // Save predictions for accuracy tracking (fire and forget)
       if (data.hourlyForecast) {
         supabase.functions.invoke('track-prediction', {
           body: {
             location,
             predictions: data.hourlyForecast.slice(0, 12).map((h: { hour: number; aqi: number; confidence: number }) => ({
               hour: h.hour,
               aqi: h.aqi,
               confidence: h.confidence,
             })),
           },
         }).catch(() => {});
       }
 
       // Verify any pending predictions with current actual AQI
       supabase.functions.invoke('verify-predictions', {
         body: { location, currentAQI },
       }).catch(() => {});
     } catch (err) {
       const message = err instanceof Error ? err.message : 'Prediction failed';
       setError(message);
       toast.error(message);
     } finally {
       setIsLoading(false);
     }
   };
 
   // Auto-fetch on location/data change
   useEffect(() => {
     fetchPrediction();
   }, [location, currentAQI]);
 
   return (
      <div className="dashboard-card p-5 h-full min-h-[340px] flex flex-col overflow-hidden">
       {/* Background gradient */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-primary to-accent z-0" />
 
       {/* Header */}
       <div className="flex items-center justify-between mb-4 relative">
         <div className="flex items-center gap-3">
           <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-white/5">
             <Brain className="w-5 h-5 text-primary" />
           </div>
           <div>
             <h3 className="font-semibold flex items-center gap-2">
               ML Predictions
               <Sparkles className="w-3.5 h-3.5 text-accent" />
             </h3>
             <p className="text-[10px] text-muted-foreground">
               {prediction?.modelInfo.name} • {Math.round((prediction?.modelInfo.accuracy || 0.85) * 100)}% accuracy
             </p>
           </div>
         </div>
           
           {/* History data indicator */}
           {historyCount > 0 && (
           <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[10px] font-medium border border-primary/20">
               <Database className="w-3 h-3" />
               {historyCount} pts
             </div>
           )}
 
         <button
           onClick={fetchPrediction}
           disabled={isLoading}
           className="p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary transition-all duration-200 disabled:opacity-50 hover:scale-105"
         >
           {isLoading ? (
             <Loader2 className="w-4 h-4 animate-spin" />
           ) : (
             <RefreshCw className="w-4 h-4" />
           )}
         </button>
       </div>
 
       {/* Error state */}
       {error && (
         <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 mb-4 backdrop-blur-sm">
           <AlertCircle className="w-4 h-4 text-destructive" />
           <span className="text-sm text-destructive">{error}</span>
         </div>
       )}
 
       {/* Loading state */}
       {isLoading && !prediction && (
         <div className="py-8 text-center">
           <div className="relative inline-block">
             <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary mb-3" />
             <div className="absolute inset-0 w-10 h-10 rounded-full bg-primary/20 blur-xl animate-pulse" />
           </div>
           <p className="text-sm text-muted-foreground">Running ML model...</p>
         </div>
       )}
 
       {/* Prediction content */}
       {prediction && (
          <div className="space-y-4 flex-1">
           {/* Overall trend & confidence */}
           <div className="flex items-center gap-3 p-3.5 rounded-xl bg-secondary/40 border border-white/5 backdrop-blur-sm">
             <TrendIcon trend={prediction.overallTrend} />
             <div className="flex-1">
               <p className="text-sm font-medium capitalize">
                 Air quality {prediction.overallTrend}
               </p>
               <p className="text-[10px] text-muted-foreground">
                 Confidence: <span className="font-semibold tabular-nums">{Math.round(prediction.confidenceScore * 100)}%</span>
               </p>
             </div>
             <div className="text-right p-2 rounded-lg bg-aqi-good/10 border border-aqi-good/20">
               <p className="text-xs text-muted-foreground">Best time</p>
               <p className="text-sm font-bold text-aqi-good tabular-nums">
                 {formatHour(prediction.bestAirQualityHour)}
               </p>
             </div>
           </div>
 
           {/* Anomaly Alert */}
           {prediction.anomalyDetection.isAnomaly && (
             <div className={`flex items-center gap-2 p-2.5 rounded-lg border ${
               prediction.anomalyDetection.severity === 'high' ? 'bg-aqi-unhealthy/10 border-aqi-unhealthy/30' :
               prediction.anomalyDetection.severity === 'medium' ? 'bg-aqi-moderate/10 border-aqi-moderate/30' :
               'bg-aqi-sensitive/10 border-aqi-sensitive/30'
             }`}>
               <AlertTriangle className={`w-4 h-4 ${
                 prediction.anomalyDetection.severity === 'high' ? 'text-aqi-unhealthy' :
                 prediction.anomalyDetection.severity === 'medium' ? 'text-aqi-moderate' : 'text-aqi-sensitive'
               }`} />
               <div className="flex-1">
                 <p className="text-xs font-medium">Anomaly Detected</p>
                 <p className="text-[10px] text-muted-foreground">{prediction.anomalyDetection.message}</p>
               </div>
               <span className="text-[10px] font-mono bg-secondary/50 px-1.5 py-0.5 rounded">
                 z={prediction.anomalyDetection.zScore.toFixed(1)}
               </span>
             </div>
           )}
 
           {/* ML Indicators Grid */}
           <div>
             <p className="text-xs font-medium flex items-center gap-1.5 mb-2">
               <Gauge className="w-3.5 h-3.5 text-primary" />
               ML Indicators
             </p>
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
               {prediction.mlIndicators.slice(0, 6).map((indicator, idx) => (
                 <div key={idx} className="p-2.5 rounded-xl bg-secondary/30 border border-white/5 group relative hover:bg-secondary/40 transition-all duration-200">
                   <div className="flex items-center justify-between mb-1">
                     <span className="text-[10px] text-muted-foreground truncate">{indicator.name}</span>
                     <span className={`w-2 h-2 rounded-full ${
                       indicator.signal === 'bullish' ? 'bg-aqi-good' :
                       indicator.signal === 'bearish' ? 'bg-aqi-unhealthy' : 'bg-muted-foreground'
                     }`} />
                   </div>
                   <p className="text-sm font-bold tabular-nums">{indicator.value}</p>
                   {/* Tooltip */}
                   <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-20 scale-95 group-hover:scale-100">
                     <div className="bg-card/95 backdrop-blur-xl border border-white/10 rounded-lg px-3 py-2 text-[10px] whitespace-nowrap shadow-xl">
                       {indicator.description}
                     </div>
                   </div>
                 </div>
               ))}
             </div>
           </div>
 
           {/* Momentum & Volatility */}
           <div className="grid grid-cols-2 gap-2">
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5">
               <div className="flex items-center gap-1.5 mb-1">
                 <Zap className="w-3.5 h-3.5 text-primary" />
                 <span className="text-[10px] text-muted-foreground">Momentum</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="flex-1">
                   <div className="flex justify-between text-[9px] text-muted-foreground mb-0.5">
                     <span>Short</span>
                     <span className="font-semibold tabular-nums">{prediction.momentum.shortTerm > 0 ? '+' : ''}{prediction.momentum.shortTerm}%</span>
                   </div>
                   <div className="h-2 bg-secondary rounded-full overflow-hidden">
                     <div 
                       className={`h-full rounded-full ${prediction.momentum.shortTerm > 0 ? 'bg-gradient-to-r from-aqi-moderate to-aqi-unhealthy' : 'bg-gradient-to-r from-aqi-good to-primary'}`}
                       style={{ width: `${Math.abs(prediction.momentum.shortTerm)}%`, marginLeft: prediction.momentum.shortTerm < 0 ? 'auto' : 0 }}
                     />
                   </div>
                 </div>
               </div>
               {prediction.momentum.divergence && (
                 <p className="text-[9px] text-aqi-moderate mt-1">⚠️ Divergence detected</p>
               )}
             </div>
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5">
               <div className="flex items-center gap-1.5 mb-1">
                 <Activity className="w-3.5 h-3.5 text-primary" />
                 <span className="text-[10px] text-muted-foreground">Volatility</span>
               </div>
               <p className="text-xl font-bold tabular-nums">{prediction.volatility.current}%</p>
               <p className="text-[9px] text-muted-foreground capitalize">{prediction.volatility.trend}</p>
             </div>
           </div>
 
           {/* Hourly mini chart */}
           <div>
             <div className="flex items-center justify-between mb-2">
               <p className="text-xs font-medium flex items-center gap-1.5">
                 <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                 Next 12 Hours
               </p>
               <p className="text-[10px] text-muted-foreground">
                 Peak: {formatHour(prediction.peakPollutionHour)}
               </p>
             </div>
             <div className="flex items-end gap-0.5 h-16">
               {prediction.hourlyForecast.slice(0, 12).map((hour, idx) => {
                 const maxAqi = Math.max(...prediction.hourlyForecast.slice(0, 12).map(h => h.aqi));
                 const height = Math.max(8, (hour.aqi / maxAqi) * 100);
                 return (
                   <div
                     key={idx}
                     className="flex-1 group relative"
                   >
                     <div
                       className={`w-full rounded-t transition-all ${getAQIBgColor(hour.aqi)} opacity-70 group-hover:opacity-100`}
                       style={{ height: `${height}%` }}
                     />
                     {/* Tooltip */}
                     <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                       <div className="bg-card border border-border/50 rounded px-2 py-1 text-[10px] whitespace-nowrap shadow-lg">
                         <p className="font-medium">{formatHour(hour.hour)}</p>
                         <p className={getAQIColor(hour.aqi)}>AQI: {hour.aqi}</p>
                       </div>
                     </div>
                   </div>
                 );
               })}
             </div>
             <div className="flex justify-between mt-1 text-[9px] text-muted-foreground">
               <span>Now</span>
               <span>+6h</span>
               <span>+12h</span>
             </div>
           </div>
 
           {/* 7-day forecast */}
           <div>
             <button
               onClick={() => setShowAdvanced(!showAdvanced)}
               className="w-full flex items-center justify-between text-xs font-medium mb-2 hover:text-primary transition-colors"
             >
               <span className="flex items-center gap-1.5">
                 <Target className="w-3.5 h-3.5 text-muted-foreground" />
                 Feature Importance & Forecast
               </span>
               {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
             </button>
             
             {showAdvanced && (
               <div className="space-y-3 animate-[fadeIn_0.2s_ease-out]">
                 {/* Feature Importance */}
                 <div className="space-y-1.5">
                   {prediction.featureImportance.map((feature, idx) => (
                     <div key={idx} className="flex items-center gap-2 text-xs">
                       <span className={`w-2 h-2 rounded-full ${
                         feature.impact === 'positive' ? 'bg-aqi-good' :
                         feature.impact === 'negative' ? 'bg-aqi-unhealthy' : 'bg-muted-foreground'
                       }`} />
                       <span className="flex-1 text-muted-foreground truncate">{feature.feature}</span>
                       <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                         <div className="h-full bg-primary" style={{ width: `${feature.importance}%` }} />
                       </div>
                       <span className="w-8 text-right font-mono text-[10px]">{feature.importance}%</span>
                     </div>
                   ))}
                 </div>
                 
                 {/* 7-day forecast bars */}
                 <div className="pt-2 border-t border-border/30">
                   <p className="text-[10px] text-muted-foreground mb-1.5">7-Day Outlook</p>
             <div className="space-y-1.5">
               {prediction.dailyForecast.map((day, idx) => (
                 <div key={idx} className="flex items-center gap-2 text-xs">
                   <span className="w-16 text-muted-foreground">{day.day}</span>
                   <div className="flex-1 h-2 bg-secondary/30 rounded-full overflow-hidden relative">
                     <div
                       className={`absolute h-full ${getAQIBgColor(day.avgAqi)} opacity-50`}
                       style={{
                         left: `${(day.minAqi / 300) * 100}%`,
                         width: `${((day.maxAqi - day.minAqi) / 300) * 100}%`,
                       }}
                     />
                     <div
                       className={`absolute w-1 h-full ${getAQIBgColor(day.avgAqi)}`}
                       style={{ left: `${(day.avgAqi / 300) * 100}%` }}
                     />
                   </div>
                   <span className={`w-8 text-right font-medium ${getAQIColor(day.avgAqi)}`}>
                     {day.avgAqi}
                   </span>
                 </div>
               ))}
             </div>
                 </div>
               </div>
             )}
           </div>
 
           {/* Key insights */}
           <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/30">
             <div className="p-2 rounded-lg bg-aqi-good/10 text-center">
               <Activity className="w-4 h-4 text-aqi-good mx-auto mb-1" />
               <p className="text-[10px] text-muted-foreground">Best for exercise</p>
               <p className="text-xs font-medium text-aqi-good">{formatHour(prediction.bestAirQualityHour)}</p>
             </div>
             <div className="p-2 rounded-lg bg-aqi-unhealthy/10 text-center">
               <AlertCircle className="w-4 h-4 text-aqi-unhealthy mx-auto mb-1" />
               <p className="text-[10px] text-muted-foreground">Avoid outdoors</p>
               <p className="text-xs font-medium text-aqi-unhealthy">{formatHour(prediction.peakPollutionHour)}</p>
             </div>
           </div>
         </div>
       )}
     </div>
   );
 };
 
 export default MLPredictionPanel;