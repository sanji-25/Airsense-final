 import { useState, useEffect } from 'react';
 import { CalendarDays, TrendingUp, TrendingDown, Minus, RefreshCw, Loader2, BarChart3, Trophy, AlertTriangle, Target, Sparkles } from 'lucide-react';
 import { supabase } from '@/integrations/supabase/client';
 import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
 
 interface DailyStats {
   date: string;
   totalPredictions: number;
   accuracy: number | null;
   meanAbsoluteError: number | null;
   avgConfidence: number | null;
 }
 
 interface WeeklyData {
   location: string;
   weeks: number;
   totalPredictions: number;
   overallAccuracy: number | null;
   overallMAE: number | null;
   threshold: number;
   dailyStats: DailyStats[];
   weeklyTrend: 'improving' | 'declining' | 'stable' | null;
   bestDay: { date: string; accuracy: number } | null;
   worstDay: { date: string; accuracy: number } | null;
   message?: string;
 }
 
 interface WeeklyAccuracyReportProps {
   location: string;
 }
 
 const formatDate = (dateStr: string): string => {
   const date = new Date(dateStr);
   return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
 };
 
 const formatShortDate = (dateStr: string): string => {
   const date = new Date(dateStr);
   return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
 };
 
 const CustomTooltip = ({ active, payload, label }: any) => {
   if (active && payload && payload.length > 0) {
     const data = payload[0].payload;
     return (
       <div className="glass-card p-3 min-w-[160px] border border-border/50">
         <p className="text-xs font-medium text-foreground mb-2">{formatDate(data.date)}</p>
         <div className="space-y-1.5">
           <div className="flex justify-between gap-3">
             <span className="text-xs text-muted-foreground">Accuracy:</span>
             <span className={`text-xs font-bold ${data.accuracy >= 80 ? 'text-aqi-good' : data.accuracy >= 60 ? 'text-aqi-moderate' : 'text-aqi-unhealthy'}`}>
               {data.accuracy}%
             </span>
           </div>
           <div className="flex justify-between gap-3">
             <span className="text-xs text-muted-foreground">Avg Error:</span>
             <span className="text-xs font-semibold tabular-nums">±{data.meanAbsoluteError}</span>
           </div>
           <div className="flex justify-between gap-3">
             <span className="text-xs text-muted-foreground">Predictions:</span>
             <span className="text-xs font-semibold tabular-nums">{data.totalPredictions}</span>
           </div>
         </div>
       </div>
     );
   }
   return null;
 };
 
 const TrendIcon = ({ trend }: { trend: 'improving' | 'declining' | 'stable' | null }) => {
   if (trend === 'improving') return <TrendingUp className="w-4 h-4 text-aqi-good" />;
   if (trend === 'declining') return <TrendingDown className="w-4 h-4 text-aqi-unhealthy" />;
   return <Minus className="w-4 h-4 text-muted-foreground" />;
 };
 
 const WeeklyAccuracyReport = ({ location }: WeeklyAccuracyReportProps) => {
   const [data, setData] = useState<WeeklyData | null>(null);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
 
   const fetchWeeklyData = async () => {
     setIsLoading(true);
     setError(null);
 
     try {
       const { data: result, error: fnError } = await supabase.functions.invoke('get-weekly-accuracy', {
         body: { location, weeks: 1 },
       });
 
       if (fnError) throw new Error(fnError.message);
       if (result.error) throw new Error(result.error);
 
       setData(result);
     } catch (err) {
       setError(err instanceof Error ? err.message : 'Failed to load weekly data');
     } finally {
       setIsLoading(false);
     }
   };
 
   useEffect(() => {
     fetchWeeklyData();
   }, [location]);
 
   const chartData = data?.dailyStats.map((d) => ({
     ...d,
     dateLabel: formatShortDate(d.date),
   })) || [];
 
   const getAccuracyColor = (accuracy: number | null) => {
     if (accuracy === null) return 'text-muted-foreground';
     if (accuracy >= 80) return 'text-aqi-good';
     if (accuracy >= 60) return 'text-aqi-moderate';
     return 'text-aqi-unhealthy';
   };
 
   const getTrendLabel = (trend: 'improving' | 'declining' | 'stable' | null) => {
     if (trend === 'improving') return 'Improving';
     if (trend === 'declining') return 'Declining';
     if (trend === 'stable') return 'Stable';
     return '--';
   };
 
   const getTrendColor = (trend: 'improving' | 'declining' | 'stable' | null) => {
     if (trend === 'improving') return 'text-aqi-good bg-aqi-good/10 border-aqi-good/20';
     if (trend === 'declining') return 'text-aqi-unhealthy bg-aqi-unhealthy/10 border-aqi-unhealthy/20';
     return 'text-muted-foreground bg-secondary/50 border-border/30';
   };
 
   return (
      <div className="dashboard-card p-5 h-full min-h-[340px] flex flex-col overflow-hidden">
       {/* Background accent */}
       <div className="absolute top-0 left-0 w-40 h-40 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-primary to-accent" />
 
       {/* Header */}
       <div className="relative flex items-center justify-between mb-4">
         <div className="flex items-center gap-3">
           <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-white/5">
             <CalendarDays className="w-5 h-5 text-primary" />
           </div>
           <div>
             <h3 className="font-semibold flex items-center gap-2">
               Weekly Report
               <Sparkles className="w-3.5 h-3.5 text-accent" />
             </h3>
             <p className="text-[10px] text-muted-foreground">
               Model performance over 7 days
             </p>
           </div>
         </div>
 
         <button
           onClick={fetchWeeklyData}
           disabled={isLoading}
           className="p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary transition-all duration-200 disabled:opacity-50 hover:scale-105"
         >
           {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
         </button>
       </div>
 
       {/* Loading */}
       {isLoading && !data && (
         <div className="py-8 text-center">
           <div className="relative inline-block">
             <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary mb-3" />
             <div className="absolute inset-0 w-10 h-10 rounded-full bg-primary/20 blur-xl animate-pulse" />
           </div>
           <p className="text-sm text-muted-foreground">Loading weekly report...</p>
         </div>
       )}
 
       {/* Error */}
       {error && (
         <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 backdrop-blur-sm">
           <AlertTriangle className="w-4 h-4 text-destructive" />
           <span className="text-sm text-destructive">{error}</span>
         </div>
       )}
 
       {/* No data */}
       {data && data.totalPredictions === 0 && (
          <div className="relative py-8 text-center flex-1 flex flex-col items-center justify-center">
           <div className="w-16 h-16 mx-auto rounded-2xl bg-secondary/50 flex items-center justify-center mb-4">
             <BarChart3 className="w-8 h-8 text-muted-foreground/50" />
           </div>
           <p className="text-sm font-medium text-muted-foreground">No weekly data yet</p>
           <p className="text-xs text-muted-foreground/70 mt-1">
             Predictions need time to be verified against actual readings.
           </p>
         </div>
       )}
 
       {/* Data display */}
       {data && data.totalPredictions > 0 && (
          <div className="relative space-y-4 flex-1">
           {/* Summary metrics */}
           <div className="grid grid-cols-3 gap-2">
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5 text-center">
               <Target className="w-4 h-4 mx-auto mb-1 text-primary" />
               <p className={`text-2xl font-bold ${getAccuracyColor(data.overallAccuracy)}`}>
                 {data.overallAccuracy !== null ? `${data.overallAccuracy}%` : '--'}
               </p>
               <p className="text-[10px] text-muted-foreground font-medium">Accuracy</p>
             </div>
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5 text-center">
               <p className="text-2xl font-bold text-foreground tabular-nums">
                 {data.overallMAE !== null ? `±${data.overallMAE}` : '--'}
               </p>
               <p className="text-[10px] text-muted-foreground font-medium">Avg Error</p>
             </div>
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5 text-center">
               <p className="text-2xl font-bold text-foreground tabular-nums">{data.totalPredictions}</p>
               <p className="text-[10px] text-muted-foreground font-medium">Verified</p>
             </div>
           </div>
 
           {/* Trend indicator */}
           <div className={`flex items-center justify-between p-3 rounded-xl border ${getTrendColor(data.weeklyTrend)}`}>
             <div className="flex items-center gap-2">
               <TrendIcon trend={data.weeklyTrend} />
               <span className="text-sm font-medium">{getTrendLabel(data.weeklyTrend)}</span>
             </div>
             <span className="text-xs opacity-70">Weekly trend</span>
           </div>
 
           {/* Accuracy chart */}
           {chartData.length > 0 && (
             <div className="h-[160px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                   <defs>
                     <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                       <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" stroke="hsla(200, 20%, 30%, 0.3)" vertical={false} />
                   <XAxis
                     dataKey="dateLabel"
                     tick={{ fill: 'hsl(200, 20%, 60%)', fontSize: 10 }}
                     axisLine={false}
                     tickLine={false}
                   />
                   <YAxis
                     domain={[0, 100]}
                     tick={{ fill: 'hsl(200, 20%, 60%)', fontSize: 10 }}
                     axisLine={false}
                     tickLine={false}
                     tickFormatter={(v) => `${v}%`}
                   />
                   <Tooltip content={<CustomTooltip />} />
                   <ReferenceLine y={80} stroke="hsl(var(--aqi-good))" strokeDasharray="5 5" strokeOpacity={0.5} />
                   <Area
                     type="monotone"
                     dataKey="accuracy"
                     stroke="hsl(var(--primary))"
                     strokeWidth={2}
                     fill="url(#accuracyGradient)"
                     dot={{ r: 4, fill: 'hsl(var(--primary))', strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                     activeDot={{ r: 6 }}
                   />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
           )}
 
           {/* Best/Worst days */}
           <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
             {data.bestDay && (
               <div className="flex items-center gap-2 p-2 rounded-lg bg-aqi-good/10 border border-aqi-good/20">
                 <Trophy className="w-4 h-4 text-aqi-good" />
                 <div>
                   <p className="text-[10px] text-muted-foreground">Best Day</p>
                   <p className="text-xs font-semibold text-aqi-good">
                     {formatShortDate(data.bestDay.date)} • {data.bestDay.accuracy}%
                   </p>
                 </div>
               </div>
             )}
             {data.worstDay && (
               <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30 border border-white/5">
                 <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                 <div>
                   <p className="text-[10px] text-muted-foreground">Needs Work</p>
                   <p className="text-xs font-semibold text-foreground">
                     {formatShortDate(data.worstDay.date)} • {data.worstDay.accuracy}%
                   </p>
                 </div>
               </div>
             )}
           </div>
         </div>
       )}
     </div>
   );
 };
 
 export default WeeklyAccuracyReport;