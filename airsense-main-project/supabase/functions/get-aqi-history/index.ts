 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const { location, hours = 24 } = await req.json();
     
     if (!location) {
       return new Response(
         JSON.stringify({ error: "location is required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseAnonKey);
 
     const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
 
     const { data, error } = await supabase
       .from("aqi_history")
       .select("aqi, pm25, temperature, humidity, wind_speed, recorded_at")
       .eq("location", location)
       .gte("recorded_at", cutoffTime)
       .order("recorded_at", { ascending: true })
       .limit(100);
 
     if (error) {
       console.error("Error fetching AQI history:", error);
       throw error;
     }
 
     console.log(`Fetched ${data?.length || 0} history records for ${location}`);
 
     return new Response(
       JSON.stringify({ 
         history: data || [],
         location,
         hours,
         count: data?.length || 0
       }),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("get-aqi-history error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Failed to fetch history" }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });