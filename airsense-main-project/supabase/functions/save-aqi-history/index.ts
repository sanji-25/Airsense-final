 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 interface AQIRecord {
   location: string;
   aqi: number;
   pm25?: number;
   pm10?: number;
   o3?: number;
   temperature?: number;
   humidity?: number;
   wind_speed?: number;
 }
 
 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const record: AQIRecord = await req.json();
     
     if (!record.location || record.aqi === undefined) {
       return new Response(
         JSON.stringify({ error: "location and aqi are required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     // Check if we already have a recent record (within 30 min) for this location
     const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString();
     const { data: existing } = await supabase
       .from("aqi_history")
       .select("id")
       .eq("location", record.location)
       .gte("recorded_at", thirtyMinsAgo)
       .limit(1);
 
     if (existing && existing.length > 0) {
       console.log(`Skipping duplicate record for ${record.location} within 30 minutes`);
       return new Response(
         JSON.stringify({ success: true, skipped: true, message: "Recent record exists" }),
         { headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     // Insert the new record
     const { error } = await supabase.from("aqi_history").insert({
       location: record.location,
       aqi: record.aqi,
       pm25: record.pm25,
       pm10: record.pm10,
       o3: record.o3,
       temperature: record.temperature,
       humidity: record.humidity,
       wind_speed: record.wind_speed,
       recorded_at: new Date().toISOString(),
     });
 
     if (error) {
       console.error("Error saving AQI history:", error);
       throw error;
     }
 
     console.log(`Saved AQI history for ${record.location}: AQI ${record.aqi}`);
 
     return new Response(
       JSON.stringify({ success: true }),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("save-aqi-history error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Failed to save" }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });