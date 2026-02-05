 import { useState, useEffect } from 'react';
 import { Target, TrendingUp, TrendingDown, RefreshCw, Loader2, BarChart3, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
 import { supabase } from '@/integrations/supabase/client';
 import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
 
 interface ComparisonData {
   time: string;
   predicted: number;
   actual: number;
   error: number;
   confidence: number;
 }
 
 interface AccuracyResult {
   location: string;
   totalPredictions: number;
   accuracy: number | null;
   meanAbsoluteError: number | null;
   rmse: number | null;
   threshold: number;
   predictions: ComparisonData[];
   message?: string;
 }
 
 interface PredictionAccuracyPanelProps {
   location: string;
 }
 
 const formatTime = (isoString: string): string => {
   const date = new Date(isoString);
   return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
 };
 
 const formatDate = (isoString: string): string => {
   const date = new Date(isoString);
   return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
 };
 
 const CustomTooltip = ({ active, payload, label }: any) => {
   if (active && payload && payload.length >= 2) {
     const predicted = payload.find((p: any) => p.dataKey === 'predicted')?.value;
     const actual = payload.find((p: any) => p.dataKey === 'actual')?.value;
     const error = Math.abs(predicted - actual);
     
     return (
       <div className="glass-card p-3 min-w-[140px] border border-border/50">
         <p className="text-xs font-medium text-foreground mb-2">{label}</p>
         <div className="space-y-1">
           <div className="flex justify-between gap-3">
             <span className="text-xs text-primary">Predicted:</span>
             <span className="text-xs font-bold">{predicted}</span>
           </div>
           <div className="flex justify-between gap-3">
             <span className="text-xs text-aqi-good">Actual:</span>
             <span className="text-xs font-bold">{actual}</span>
           </div>
           <div className="flex justify-between gap-3 pt-1 border-t border-border/30">
             <span className="text-xs text-muted-foreground">Error:</span>
             <span className={`text-xs font-bold ${error <= 15 ? 'text-aqi-good' : error <= 30 ? 'text-aqi-moderate' : 'text-aqi-unhealthy'}`}>
               ±{error}
             </span>
           </div>
         </div>
       </div>
     );
   }
   return null;
 };
 
 const PredictionAccuracyPanel = ({ location }: PredictionAccuracyPanelProps) => {
   const [data, setData] = useState<AccuracyResult | null>(null);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
 
   const fetchAccuracy = async () => {
     setIsLoading(true);
     setError(null);
 
     try {
       const { data: result, error: fnError } = await supabase.functions.invoke('get-prediction-accuracy', {
         body: { location, hours: 48 },
       });
 
       if (fnError) throw new Error(fnError.message);
       if (result.error) throw new Error(result.error);
 
       setData(result);
     } catch (err) {
       setError(err instanceof Error ? err.message : 'Failed to load accuracy data');
     } finally {
       setIsLoading(false);
     }
   };
 
   useEffect(() => {
     fetchAccuracy();
   }, [location]);
 
   const chartData = data?.predictions.map((p) => ({
     time: formatTime(p.time),
     date: formatDate(p.time),
     predicted: p.predicted,
     actual: p.actual,
     error: p.error,
   })) || [];
 
   const getAccuracyColor = (accuracy: number | null) => {
     if (accuracy === null) return 'text-muted-foreground';
     if (accuracy >= 80) return 'text-aqi-good';
     if (accuracy >= 60) return 'text-aqi-moderate';
     return 'text-aqi-unhealthy';
   };
 
   const getAccuracyIcon = (accuracy: number | null) => {
     if (accuracy === null) return <AlertCircle className="w-5 h-5 text-muted-foreground" />;
     if (accuracy >= 80) return <CheckCircle2 className="w-5 h-5 text-aqi-good" />;
     if (accuracy >= 60) return <TrendingUp className="w-5 h-5 text-aqi-moderate" />;
     return <XCircle className="w-5 h-5 text-aqi-unhealthy" />;
   };
 
   return (
      <div className="dashboard-card p-5 h-full min-h-[340px] flex flex-col overflow-hidden">
       {/* Background accent */}
       <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-accent to-primary" />
       
       {/* Header */}
       <div className="relative flex items-center justify-between mb-4">
         <div className="flex items-center gap-3">
           <div className="p-2.5 rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 border border-white/5">
             <Target className="w-5 h-5 text-accent" />
           </div>
           <div>
             <h3 className="font-semibold">Prediction Accuracy</h3>
             <p className="text-[10px] text-muted-foreground">
               ML predictions vs actual readings
             </p>
           </div>
         </div>
 
         <button
           onClick={fetchAccuracy}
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
           <p className="text-sm text-muted-foreground">Loading accuracy data...</p>
         </div>
       )}
 
       {/* Error */}
       {error && (
         <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 backdrop-blur-sm">
           <AlertCircle className="w-4 h-4 text-destructive" />
           <span className="text-sm text-destructive">{error}</span>
         </div>
       )}
 
       {/* No data yet */}
       {data && data.totalPredictions === 0 && (
          <div className="relative py-8 text-center flex-1 flex flex-col items-center justify-center">
           <div className="w-16 h-16 mx-auto rounded-2xl bg-secondary/50 flex items-center justify-center mb-4">
             <BarChart3 className="w-8 h-8 text-muted-foreground/50" />
           </div>
           <p className="text-sm font-medium text-muted-foreground">No verified predictions yet</p>
           <p className="text-xs text-muted-foreground/70 mt-1">
             Keep using the app to collect prediction data.<br />
             Accuracy tracking requires time to verify predictions.
           </p>
         </div>
       )}
 
       {/* Data display */}
       {data && data.totalPredictions > 0 && (
          <div className="relative space-y-4 flex-1">
           {/* Metrics row */}
           <div className="grid grid-cols-3 gap-2">
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5 text-center">
               <div className="flex justify-center mb-1">{getAccuracyIcon(data.accuracy)}</div>
               <p className={`text-2xl font-bold ${getAccuracyColor(data.accuracy)}`}>
                 {data.accuracy !== null ? `${data.accuracy}%` : '--'}
               </p>
               <p className="text-[10px] text-muted-foreground font-medium">Accuracy</p>
             </div>
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5 text-center">
               <p className="text-2xl font-bold text-foreground">
                 {data.meanAbsoluteError !== null ? <span className="tabular-nums">±{data.meanAbsoluteError}</span> : '--'}
               </p>
               <p className="text-[10px] text-muted-foreground font-medium">Avg Error</p>
             </div>
             <div className="p-3 rounded-xl bg-secondary/30 border border-white/5 text-center">
               <p className="text-2xl font-bold text-foreground tabular-nums">{data.totalPredictions}</p>
               <p className="text-[10px] text-muted-foreground font-medium">Verified</p>
             </div>
           </div>
 
           {/* Chart */}
           {chartData.length > 0 && (
             <div className="h-[180px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                   <CartesianGrid strokeDasharray="3 3" stroke="hsla(200, 20%, 30%, 0.3)" vertical={false} />
                   <XAxis
                     dataKey="time"
                     tick={{ fill: 'hsl(200, 20%, 60%)', fontSize: 10 }}
                     axisLine={false}
                     tickLine={false}
                     interval="preserveStartEnd"
                   />
                   <YAxis
                     tick={{ fill: 'hsl(200, 20%, 60%)', fontSize: 10 }}
                     axisLine={false}
                     tickLine={false}
                     domain={['dataMin - 10', 'dataMax + 10']}
                   />
                   <Tooltip content={<CustomTooltip />} />
                   <Legend
                     wrapperStyle={{ fontSize: '10px' }}
                     iconSize={8}
                   />
                   <Line
                     type="monotone"
                     dataKey="predicted"
                     name="Predicted"
                     stroke="hsl(var(--primary))"
                     strokeWidth={2}
                     dot={{ r: 3, fill: 'hsl(var(--primary))' }}
                     activeDot={{ r: 5 }}
                   />
                   <Line
                     type="monotone"
                     dataKey="actual"
                     name="Actual"
                     stroke="hsl(var(--aqi-good))"
                     strokeWidth={2}
                     strokeDasharray="5 5"
                     dot={{ r: 3, fill: 'hsl(var(--aqi-good))' }}
                     activeDot={{ r: 5 }}
                   />
                 </LineChart>
               </ResponsiveContainer>
             </div>
           )}
 
           {/* Legend explanation */}
           <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground pt-3 border-t border-white/5">
             <span className="px-2 py-0.5 rounded-full bg-secondary/50">±{data.threshold} AQI threshold</span>
             <span>•</span>
             <span className="font-medium tabular-nums">RMSE: {data.rmse}</span>
           </div>
         </div>
       )}
     </div>
   );
 };
 
 export default PredictionAccuracyPanel;