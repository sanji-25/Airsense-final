import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const AQICN_API_KEY = (Deno.env.get('AQICN_API_KEY') ?? '').trim();
    if (!AQICN_API_KEY) {
      console.error('AQICN_API_KEY is not configured');
      throw new Error('AQICN_API_KEY is not configured');
    }

    const { city } = await req.json();
    
    if (!city) {
      console.error('City parameter is required');
      return new Response(
        JSON.stringify({ error: 'City parameter is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Fetching AQI data for city: ${city}`);

    // Map common city names to AQICN station IDs
    const cityMappings: Record<string, string> = {
      'San Francisco': 'san-francisco',
      'New York': 'new-york',
      'Los Angeles': 'los-angeles',
      'London': 'london',
      'Paris': 'paris',
      'Tokyo': 'tokyo',
      'Beijing': 'beijing',
      'Delhi': 'delhi',
      'Sydney': 'sydney',
      'Mumbai': 'mumbai',
      'Ho Chi Minh City': 'vietnam/ho-chi-minh-city',
      'Singapore': 'singapore',
      'Bangkok': 'bangkok',
      'Dubai': 'dubai',
      'Seoul': 'seoul',
      'Berlin': 'berlin',
      'Toronto': 'toronto',
      'Shanghai': 'shanghai',
      'Hong Kong': 'hong-kong',
      'Madrid': 'madrid',
      'Rome': 'rome',
      'Chicago': 'chicago',
      'Mexico City': 'mexico/mexico-city',
      'São Paulo': 'brazil/sao-paulo',
      'Cairo': 'egypt/cairo',
      'Jakarta': 'indonesia/jakarta',
      'Moscow': 'russia/moscow',
      'Istanbul': 'turkey/istanbul',
      'Karachi': 'pakistan/karachi',
      'Lagos': 'nigeria/lagos',
    };

    const searchCity = cityMappings[city] || city.toLowerCase().replace(/\s+/g, '-');
    
    // Try the search endpoint first for better city matching
    let apiUrl = `https://api.waqi.info/feed/${encodeURIComponent(searchCity)}/?token=${AQICN_API_KEY}`;
    
    console.log(`Calling AQICN API for: ${searchCity}`);
    
    let response = await fetch(apiUrl);
    let data = await response.json();

    console.log(`AQICN API response status: ${data.status}, data:`, JSON.stringify(data).substring(0, 200));

    // If the token is invalid, return a 200 with a structured error to avoid client-side hard failures
    if (data?.status === 'error' && (data?.data === 'Invalid key' || /invalid key/i.test(String(data?.data ?? '')))) {
      console.error('AQICN token appears invalid. Please update AQICN_API_KEY.');
      return new Response(
        JSON.stringify({
          error: 'invalid_api_key',
          message: 'AQICN API token is invalid. Please update the backend secret AQICN_API_KEY with a valid token from aqicn.org.',
          aqi: null,
          city,
          time: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // If feed endpoint fails, try search endpoint
    if (data.status !== 'ok') {
      console.log('Feed endpoint failed, trying search endpoint...');
      const searchUrl = `https://api.waqi.info/search/?token=${AQICN_API_KEY}&keyword=${encodeURIComponent(city)}`;
      const searchResponse = await fetch(searchUrl);
      const searchData = await searchResponse.json();
      
      console.log(`Search API response:`, JSON.stringify(searchData).substring(0, 300));
      
      if (searchData.status === 'ok' && searchData.data && searchData.data.length > 0) {
        // Get the first result's station
        const stationId = searchData.data[0].uid;
        const stationUrl = `https://api.waqi.info/feed/@${stationId}/?token=${AQICN_API_KEY}`;
        response = await fetch(stationUrl);
        data = await response.json();
        console.log(`Station API response status: ${data.status}`);
      }
    }

    if (data.status === 'ok' && data.data) {
      const aqiData = {
        aqi: data.data.aqi,
        city: data.data.city?.name || city,
        time: data.data.time?.s || new Date().toISOString(),
        pm25: data.data.iaqi?.pm25?.v || null,
        pm10: data.data.iaqi?.pm10?.v || null,
        o3: data.data.iaqi?.o3?.v || null,
        no2: data.data.iaqi?.no2?.v || null,
        so2: data.data.iaqi?.so2?.v || null,
        co: data.data.iaqi?.co?.v || null,
        temperature: data.data.iaqi?.t?.v || null,
        humidity: data.data.iaqi?.h?.v || null,
        wind: data.data.iaqi?.w?.v || null,
        pressure: data.data.iaqi?.p?.v || null,
        forecast: data.data.forecast?.daily || null,
        dominentPol: data.data.dominentpol || null,
      };

      console.log(`Successfully fetched AQI data: ${JSON.stringify(aqiData)}`);

      return new Response(
        JSON.stringify(aqiData),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      console.log(`City not found or API error for: ${city}, status: ${data.status}`);
      return new Response(
        JSON.stringify({ 
          error: 'City not found',
          message: `Could not find AQI data for "${city}". Try a different city name.`
        }),
        // IMPORTANT: return 200 so the frontend can fall back gracefully without a hard runtime error
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error: unknown) {
    console.error('Error fetching AQI data:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to fetch AQI data', message: errorMessage }),
      // Return 200 so clients can fall back instead of hard-failing the UI
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
