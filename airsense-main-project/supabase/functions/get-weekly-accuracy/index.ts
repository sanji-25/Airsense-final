 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 interface DailyStats {
   date: string;
   totalPredictions: number;
   accuracy: number | null;
   meanAbsoluteError: number | null;
   avgConfidence: number | null;
 }
 
 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const { location, weeks = 1 } = await req.json();
 
     if (!location) {
       return new Response(
         JSON.stringify({ error: "location is required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     const daysBack = weeks * 7;
     const startDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString();
 
     // Fetch all verified predictions for the location
     const { data: predictions, error } = await supabase
       .from("aqi_predictions")
       .select("*")
       .eq("location", location)
       .not("actual_aqi", "is", null)
       .gte("created_at", startDate)
       .order("created_at", { ascending: true });
 
     if (error) {
       console.error("Error fetching predictions:", error);
       throw error;
     }
 
     console.log(`Found ${predictions?.length || 0} verified predictions for ${location}`);
 
     if (!predictions || predictions.length === 0) {
       return new Response(
         JSON.stringify({
           location,
           weeks,
           totalPredictions: 0,
           overallAccuracy: null,
           overallMAE: null,
           dailyStats: [],
           weeklyTrend: null,
           bestDay: null,
           worstDay: null,
           message: "No verified predictions available yet"
         }),
         { headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     // Group predictions by date
     const byDate = new Map<string, typeof predictions>();
     for (const pred of predictions) {
       const date = new Date(pred.created_at).toISOString().split("T")[0];
       if (!byDate.has(date)) {
         byDate.set(date, []);
       }
       byDate.get(date)!.push(pred);
     }
 
     // Calculate daily stats
     const threshold = 15;
     const dailyStats: DailyStats[] = [];
 
     for (const [date, preds] of byDate) {
       const accurateCount = preds.filter(
         (p) => Math.abs(p.predicted_aqi - p.actual_aqi!) <= threshold
       ).length;
       
       const errors = preds.map((p) => Math.abs(p.predicted_aqi - p.actual_aqi!));
       const mae = errors.reduce((a, b) => a + b, 0) / errors.length;
       
       const confidences = preds
         .filter((p) => p.confidence !== null)
         .map((p) => p.confidence!);
       const avgConfidence = confidences.length > 0
         ? confidences.reduce((a, b) => a + b, 0) / confidences.length
         : null;
 
       dailyStats.push({
         date,
         totalPredictions: preds.length,
         accuracy: Math.round((accurateCount / preds.length) * 100),
         meanAbsoluteError: Math.round(mae * 10) / 10,
         avgConfidence: avgConfidence ? Math.round(avgConfidence * 100) : null,
       });
     }
 
     // Sort by date
     dailyStats.sort((a, b) => a.date.localeCompare(b.date));
 
     // Calculate overall stats
     const allErrors = predictions.map((p) => Math.abs(p.predicted_aqi - p.actual_aqi!));
     const overallMAE = Math.round((allErrors.reduce((a, b) => a + b, 0) / allErrors.length) * 10) / 10;
     
     const accurateTotal = predictions.filter(
       (p) => Math.abs(p.predicted_aqi - p.actual_aqi!) <= threshold
     ).length;
     const overallAccuracy = Math.round((accurateTotal / predictions.length) * 100);
 
     // Calculate weekly trend (if we have at least 2 days of data)
     let weeklyTrend: "improving" | "declining" | "stable" | null = null;
     if (dailyStats.length >= 2) {
       const recentDays = dailyStats.slice(-3);
       const olderDays = dailyStats.slice(0, Math.max(1, dailyStats.length - 3));
       
       const recentAvg = recentDays.reduce((a, b) => a + (b.accuracy || 0), 0) / recentDays.length;
       const olderAvg = olderDays.reduce((a, b) => a + (b.accuracy || 0), 0) / olderDays.length;
       
       const diff = recentAvg - olderAvg;
       if (diff > 5) weeklyTrend = "improving";
       else if (diff < -5) weeklyTrend = "declining";
       else weeklyTrend = "stable";
     }
 
     // Find best and worst days
     const validDays = dailyStats.filter((d) => d.accuracy !== null);
     const bestDay = validDays.length > 0
       ? validDays.reduce((a, b) => (a.accuracy! > b.accuracy! ? a : b))
       : null;
     const worstDay = validDays.length > 0
       ? validDays.reduce((a, b) => (a.accuracy! < b.accuracy! ? a : b))
       : null;
 
     const result = {
       location,
       weeks,
       totalPredictions: predictions.length,
       overallAccuracy,
       overallMAE,
       threshold,
       dailyStats,
       weeklyTrend,
       bestDay: bestDay ? { date: bestDay.date, accuracy: bestDay.accuracy } : null,
       worstDay: worstDay ? { date: worstDay.date, accuracy: worstDay.accuracy } : null,
     };
 
     console.log("Weekly accuracy report:", JSON.stringify(result, null, 2));
 
     return new Response(
       JSON.stringify(result),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("get-weekly-accuracy error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Failed to get weekly accuracy" }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });