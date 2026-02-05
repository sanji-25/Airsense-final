import { useState } from 'react';
import { Brain, Sparkles, TrendingUp, Heart, Activity, Calendar, Loader2, AlertCircle, RefreshCw, Lightbulb, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AQIData {
  currentAQI: number;
  pm25: number;
  pm10: number;
  o3: number;
  location: string;
  forecast: { day: string; aqi: number }[];
}

interface Insight {
  type: 'trend' | 'health' | 'activity' | 'forecast';
  title: string;
  description: string;
}

interface AIInsights {
  summary: string;
  healthRisk: 'low' | 'moderate' | 'high' | 'severe';
  insights: Insight[];
  recommendations: string[];
  bestTimeOutdoor: string;
}

const insightIcons = {
  trend: TrendingUp,
  health: Heart,
  activity: Activity,
  forecast: Calendar,
};

const healthRiskColors = {
  low: 'hsl(var(--aqi-good))',
  moderate: 'hsl(var(--aqi-moderate))',
  high: 'hsl(var(--aqi-unhealthy))',
  severe: 'hsl(var(--aqi-hazardous))',
};

interface AIInsightsPanelProps {
  aqiData: AQIData;
}

const AIInsightsPanel = ({ aqiData }: AIInsightsPanelProps) => {
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-insights', {
        body: { aqiData },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setInsights(data);
      toast.success('AI insights generated successfully!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate insights';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const riskColor = insights ? healthRiskColors[insights.healthRisk] : healthRiskColors.low;

  return (
    <div className="glass-card-strong p-6 h-full min-h-[340px] flex flex-col animate-slide-up-delay-3 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-20 bg-gradient-to-br from-primary/30 to-accent/30" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/20 animate-pulse-subtle">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2">
              AI Predictions
              <Sparkles className="w-4 h-4 text-accent animate-twinkle" />
            </h3>
            <p className="text-xs text-muted-foreground">Powered by machine learning</p>
          </div>
        </div>

        <button
          onClick={generateInsights}
          disabled={isLoading}
          className="glass-button px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium hover:ring-2 hover:ring-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          {isLoading ? 'Analyzing...' : insights ? 'Refresh' : 'Generate'}
        </button>
      </div>

      {/* Content */}
      {!insights && !isLoading && !error && (
        <div className="text-center py-8 flex-1 flex flex-col items-center justify-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/30 flex items-center justify-center">
            <Brain className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-2">No insights generated yet</p>
          <p className="text-xs text-muted-foreground">Click "Generate" to get AI-powered analysis</p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
          <AlertCircle className="w-5 h-5 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {isLoading && (
        <div className="space-y-4 py-4">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground">Analyzing air quality patterns...</p>
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-secondary/30 rounded animate-pulse" style={{ width: `${100 - i * 15}%` }} />
            ))}
          </div>
        </div>
      )}

      {insights && !isLoading && (
        <div className="space-y-5 relative flex-1">
          {/* Summary */}
          <div className="p-4 rounded-xl bg-secondary/20 border-l-4" style={{ borderColor: riskColor }}>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full capitalize"
                style={{ backgroundColor: `${riskColor}20`, color: riskColor }}
              >
                {insights.healthRisk} risk
              </span>
            </div>
            <p className="text-sm text-foreground">{insights.summary}</p>
          </div>

          {/* Insights grid */}
          <div className="grid sm:grid-cols-2 gap-3">
            {insights.insights.slice(0, 4).map((insight, index) => {
              const Icon = insightIcons[insight.type] || Lightbulb;
              return (
                <div
                  key={index}
                  className="p-3 rounded-xl bg-secondary/20 hover:bg-secondary/30 transition-all duration-300 group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-foreground mb-1">{insight.title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2">{insight.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Best time outdoor */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/20">
            <Clock className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Best time for outdoor activities</p>
              <p className="text-sm font-medium text-primary">{insights.bestTimeOutdoor}</p>
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-accent" />
              Recommendations
            </h4>
            <ul className="space-y-2">
              {insights.recommendations.map((rec, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIInsightsPanel;
