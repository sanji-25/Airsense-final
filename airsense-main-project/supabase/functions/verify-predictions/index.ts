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
     const { location, currentAQI } = await req.json();
 
     if (!location || currentAQI === undefined) {
       return new Response(
         JSON.stringify({ error: "location and currentAQI required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
    const thirtyMinutesAhead = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
 
    // Find unverified predictions whose predicted_for time is within a reasonable window
    // This catches predictions that were made for times that have now passed or are imminent
     const { data: unverified, error: fetchError } = await supabase
       .from("aqi_predictions")
       .select("id, predicted_aqi, predicted_for")
       .eq("location", location)
       .is("actual_aqi", null)
      .lte("predicted_for", thirtyMinutesAhead)
      .gte("predicted_for", twoHoursAgo);
 
     if (fetchError) throw fetchError;
 
    console.log(`Found ${unverified?.length || 0} unverified predictions for ${location} between ${twoHoursAgo} and ${thirtyMinutesAhead}`);

     if (!unverified || unverified.length === 0) {
      // Also try to verify any older unverified predictions (up to 24 hours old)
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      const { data: olderUnverified, error: olderFetchError } = await supabase
        .from("aqi_predictions")
        .select("id, predicted_aqi, predicted_for")
        .eq("location", location)
        .is("actual_aqi", null)
        .lte("predicted_for", now.toISOString())
        .gte("predicted_for", twentyFourHoursAgo)
        .limit(50);

      if (!olderFetchError && olderUnverified && olderUnverified.length > 0) {
        console.log(`Found ${olderUnverified.length} older unverified predictions to verify`);
        const olderIds = olderUnverified.map((p) => p.id);
        const { error: updateError } = await supabase
          .from("aqi_predictions")
          .update({ actual_aqi: currentAQI, verified_at: now.toISOString() })
          .in("id", olderIds);

        if (updateError) {
          console.error("Error updating older predictions:", updateError);
        } else {
          console.log(`Verified ${olderIds.length} older predictions for ${location}`);
          return new Response(
            JSON.stringify({ success: true, verified: olderIds.length }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }

       return new Response(
         JSON.stringify({ success: true, verified: 0 }),
         { headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     // Update predictions with actual AQI
     const ids = unverified.map((p) => p.id);
     const { error: updateError } = await supabase
       .from("aqi_predictions")
       .update({ actual_aqi: currentAQI, verified_at: now.toISOString() })
       .in("id", ids);
 
     if (updateError) throw updateError;
 
     console.log(`Verified ${ids.length} predictions for ${location} with actual AQI ${currentAQI}`);
 
     return new Response(
       JSON.stringify({ success: true, verified: ids.length }),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("verify-predictions error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Failed" }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });