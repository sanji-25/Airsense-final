import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface CityResult {
  uid: number;
  name: string;
  aqi: string;
  time: { tz: string; stime: string; vtime: number };
  station: { name: string; geo: [number, number]; url: string };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const AQICN_API_KEY = (Deno.env.get('AQICN_API_KEY') ?? '').trim();
    if (!AQICN_API_KEY) {
      console.error('AQICN_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: 'api_key_missing', cities: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { keyword } = await req.json();
    
    if (!keyword || typeof keyword !== 'string' || keyword.trim().length < 2) {
      return new Response(
        JSON.stringify({ cities: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Searching cities for keyword: ${keyword}`);

    const searchUrl = `https://api.waqi.info/search/?token=${AQICN_API_KEY}&keyword=${encodeURIComponent(keyword.trim())}`;
    const response = await fetch(searchUrl);
    const data = await response.json();

    console.log(`AQICN search response status: ${data.status}, count: ${data.data?.length ?? 0}`);

    if (data.status === 'error' && data.data === 'Invalid key') {
      console.error('AQICN token is invalid');
      return new Response(
        JSON.stringify({ error: 'invalid_api_key', cities: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (data.status === 'ok' && Array.isArray(data.data)) {
      const cities = data.data.slice(0, 10).map((result: CityResult) => ({
        uid: result.uid,
        name: result.station?.name ?? 'Unknown',
        aqi: result.aqi === '-' ? null : parseInt(result.aqi, 10),
        geo: result.station?.geo ?? null,
      }));

      return new Response(
        JSON.stringify({ cities }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ cities: [] }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    console.error('Error searching cities:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage, cities: [] }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
