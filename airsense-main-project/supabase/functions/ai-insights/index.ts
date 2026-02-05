import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface AQIData {
  currentAQI: number;
  pm25: number;
  pm10: number;
  o3: number;
  location: string;
  forecast: { day: string; aqi: number }[];
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { aqiData } = await req.json() as { aqiData: AQIData };
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("AI service not configured");
    }

    console.log("Generating AI insights for AQI data:", JSON.stringify(aqiData));

    const systemPrompt = `You are an expert air quality analyst and health advisor. Analyze the provided air quality data and provide actionable insights.

Your response should be a JSON object with the following structure:
{
  "summary": "A brief 1-2 sentence summary of current conditions",
  "healthRisk": "low" | "moderate" | "high" | "severe",
  "insights": [
    { "type": "trend" | "health" | "activity" | "forecast", "title": "Short title", "description": "Detailed insight" }
  ],
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
  "bestTimeOutdoor": "Suggested best time for outdoor activities based on forecast"
}

Be specific, actionable, and consider the forecast data to predict trends.`;

    const userPrompt = `Analyze this air quality data for ${aqiData.location}:

Current AQI: ${aqiData.currentAQI}
PM2.5: ${aqiData.pm25} µg/m³
PM10: ${aqiData.pm10} µg/m³
Ozone (O₃): ${aqiData.o3} ppb

7-Day Forecast:
${aqiData.forecast.map(f => `- ${f.day}: AQI ${f.aqi}`).join('\n')}

Provide detailed analysis and personalized recommendations.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI service error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("AI response received:", content.substring(0, 200));

    // Parse the JSON from the response
    let insights;
    try {
      // Extract JSON from the response (handle markdown code blocks)
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      const jsonStr = jsonMatch[1] || content;
      insights = JSON.parse(jsonStr.trim());
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      // Return a fallback structured response
      insights = {
        summary: content.substring(0, 200),
        healthRisk: aqiData.currentAQI <= 50 ? "low" : aqiData.currentAQI <= 100 ? "moderate" : "high",
        insights: [
          { type: "trend", title: "Analysis", description: content.substring(0, 300) }
        ],
        recommendations: ["Monitor air quality regularly", "Check forecasts before outdoor activities"],
        bestTimeOutdoor: "Early morning or late evening"
      };
    }

    return new Response(JSON.stringify(insights), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("AI insights error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
