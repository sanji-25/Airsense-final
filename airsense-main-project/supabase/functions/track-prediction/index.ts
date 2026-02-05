 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 interface PredictionRecord {
   location: string;
   predictions: { hour: number; aqi: number; confidence: number }[];
 }
 
 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const { location, predictions }: PredictionRecord = await req.json();
 
     if (!location || !predictions?.length) {
       return new Response(
         JSON.stringify({ error: "location and predictions are required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     const now = new Date();
     const records = predictions.slice(0, 12).map((pred) => {
       const predictedFor = new Date(now.getTime() + pred.hour * 60 * 60 * 1000);
       return {
         location,
         predicted_aqi: pred.aqi,
         predicted_for: predictedFor.toISOString(),
         confidence: pred.confidence,
         model_version: "2.0.0",
       };
     });
 
     // Check for existing predictions within the same hour to avoid duplicates
     const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
     const { data: existing } = await supabase
       .from("aqi_predictions")
       .select("id")
       .eq("location", location)
       .gte("created_at", oneHourAgo)
       .limit(1);
 
     if (existing && existing.length > 0) {
       console.log(`Skipping duplicate predictions for ${location}`);
       return new Response(
         JSON.stringify({ success: true, skipped: true, message: "Recent predictions exist" }),
         { headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const { error } = await supabase.from("aqi_predictions").insert(records);
 
     if (error) {
       console.error("Error saving predictions:", error);
       throw error;
     }
 
     console.log(`Saved ${records.length} predictions for ${location}`);
 
     return new Response(
       JSON.stringify({ success: true, count: records.length }),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("track-prediction error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Failed" }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });