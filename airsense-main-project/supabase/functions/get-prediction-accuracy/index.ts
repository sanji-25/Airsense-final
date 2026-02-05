 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 interface VerifiedPrediction {
   id: string;
   predicted_aqi: number;
   actual_aqi: number;
   predicted_for: string;
   confidence: number;
 }
 
 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const { location, hours = 48 } = await req.json();
 
     if (!location) {
       return new Response(
         JSON.stringify({ error: "location is required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseAnonKey);
 
     const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
 
     // Get verified predictions
     const { data: verified, error } = await supabase
       .from("aqi_predictions")
       .select("id, predicted_aqi, actual_aqi, predicted_for, confidence")
       .eq("location", location)
       .not("actual_aqi", "is", null)
       .gte("verified_at", cutoff)
       .order("predicted_for", { ascending: true })
       .limit(100);
 
     if (error) throw error;
 
     const predictions = (verified || []) as VerifiedPrediction[];
 
     if (predictions.length === 0) {
       return new Response(
         JSON.stringify({
           location,
           totalPredictions: 0,
           accuracy: null,
           meanAbsoluteError: null,
           predictions: [],
           message: "No verified predictions yet. Keep using the app to collect data!",
         }),
         { headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     // Calculate metrics
     let totalError = 0;
     let withinThreshold = 0;
     const threshold = 15; // AQI points
 
     const comparisonData = predictions.map((p) => {
       const error = Math.abs(p.predicted_aqi - p.actual_aqi);
       totalError += error;
       if (error <= threshold) withinThreshold++;
 
       return {
         time: p.predicted_for,
         predicted: p.predicted_aqi,
         actual: p.actual_aqi,
         error,
         confidence: p.confidence,
       };
     });
 
     const meanAbsoluteError = Math.round((totalError / predictions.length) * 10) / 10;
     const accuracy = Math.round((withinThreshold / predictions.length) * 100);
 
     // Calculate RMSE
     const squaredErrors = predictions.reduce(
       (sum, p) => sum + Math.pow(p.predicted_aqi - p.actual_aqi, 2),
       0
     );
     const rmse = Math.round(Math.sqrt(squaredErrors / predictions.length) * 10) / 10;
 
     console.log(`Accuracy for ${location}: ${accuracy}% (${predictions.length} predictions)`);
 
     return new Response(
       JSON.stringify({
         location,
         totalPredictions: predictions.length,
         accuracy,
         meanAbsoluteError,
         rmse,
         threshold,
         predictions: comparisonData,
       }),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("get-prediction-accuracy error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Failed" }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });