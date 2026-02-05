import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Calculator, Wind, Droplets, AlertTriangle, CheckCircle, Info, Loader2, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PredictionResult {
  predictedAQI: number;
  category: string;
  confidence: number;
  dominantPollutant: string;
  healthAdvice: string;
  breakdownPM25: { aqi: number; percentage: number };
  breakdownPM10: { aqi: number; percentage: number };
  modelInfo: {
    name: string;
    version: string;
    algorithm: string;
  };
}

const AQIPredictorPanel = () => {
  const [pm25, setPm25] = useState<string>('');
  const [pm10, setPm10] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-aqi-good';
    if (aqi <= 100) return 'text-aqi-moderate';
    if (aqi <= 150) return 'text-aqi-sensitive';
    if (aqi <= 200) return 'text-aqi-unhealthy';
    if (aqi <= 300) return 'text-aqi-very-unhealthy';
    return 'text-aqi-hazardous';
  };

  const getAQIBgColor = (aqi: number) => {
    if (aqi <= 50) return 'bg-aqi-good/20 border-aqi-good/30';
    if (aqi <= 100) return 'bg-aqi-moderate/20 border-aqi-moderate/30';
    if (aqi <= 150) return 'bg-aqi-sensitive/20 border-aqi-sensitive/30';
    if (aqi <= 200) return 'bg-aqi-unhealthy/20 border-aqi-unhealthy/30';
    if (aqi <= 300) return 'bg-aqi-very-unhealthy/20 border-aqi-very-unhealthy/30';
    return 'bg-aqi-hazardous/20 border-aqi-hazardous/30';
  };

  const handlePredict = async () => {
    const pm25Value = parseFloat(pm25);
    const pm10Value = parseFloat(pm10);

    if (isNaN(pm25Value) || isNaN(pm10Value)) {
      toast.error('Please enter valid numbers for both pollutants');
      return;
    }

    if (pm25Value < 0 || pm10Value < 0) {
      toast.error('Pollutant values cannot be negative');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('predict-aqi-from-pollutants', {
        body: { pm25: pm25Value, pm10: pm10Value },
      });

      if (error) throw error;

      setResult(data);
      toast.success('AQI prediction complete');
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error('Failed to predict AQI. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPm25('');
    setPm10('');
    setResult(null);
  };

  return (
    <Card className="dashboard-card h-[340px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calculator className="w-4 h-4 text-primary" />
          AQI Predictor
          <span className="ml-auto text-[10px] font-normal text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
            ML Model
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto space-y-4">
        {/* Input Section */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="pm25" className="text-xs flex items-center gap-1.5">
              <Droplets className="w-3 h-3 text-primary" />
              PM2.5 (μg/m³)
            </Label>
            <Input
              id="pm25"
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g., 35.5"
              value={pm25}
              onChange={(e) => setPm25(e.target.value)}
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pm10" className="text-xs flex items-center gap-1.5">
              <Wind className="w-3 h-3 text-accent" />
              PM10 (μg/m³)
            </Label>
            <Input
              id="pm10"
              type="number"
              min="0"
              step="1"
              placeholder="e.g., 150"
              value={pm10}
              onChange={(e) => setPm10(e.target.value)}
              className="h-9 text-sm"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handlePredict}
            disabled={loading || !pm25 || !pm10}
            className="flex-1 h-8 text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                Predicting...
              </>
            ) : (
              <>
                <TrendingUp className="w-3 h-3 mr-1.5" />
                Predict AQI
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={handleClear}
            disabled={loading}
            className="h-8 text-xs px-3"
          >
            Clear
          </Button>
        </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-3 animate-in fade-in-50 duration-300">
            {/* Main AQI Result */}
            <div className={`rounded-lg border p-3 ${getAQIBgColor(result.predictedAQI)}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">Predicted AQI</span>
                <span className={`text-2xl font-bold ${getAQIColor(result.predictedAQI)}`}>
                  {result.predictedAQI}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${getAQIColor(result.predictedAQI)}`}>
                  {result.category}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {Math.round(result.confidence * 100)}% confidence
                </span>
              </div>
            </div>

            {/* Pollutant Breakdown */}
            <div className="grid grid-cols-2 gap-2">
              <div className="glass-card p-2 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-muted-foreground">PM2.5 AQI</span>
                  <span className="text-xs font-semibold">{result.breakdownPM25.aqi}</span>
                </div>
                <Progress value={result.breakdownPM25.percentage} className="h-1" />
                <span className="text-[9px] text-muted-foreground">{result.breakdownPM25.percentage}% contribution</span>
              </div>
              <div className="glass-card p-2 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-muted-foreground">PM10 AQI</span>
                  <span className="text-xs font-semibold">{result.breakdownPM10.aqi}</span>
                </div>
                <Progress value={result.breakdownPM10.percentage} className="h-1" />
                <span className="text-[9px] text-muted-foreground">{result.breakdownPM10.percentage}% contribution</span>
              </div>
            </div>

            {/* Health Advice */}
            <div className="flex items-start gap-2 p-2 rounded-lg bg-secondary/30">
              {result.predictedAQI <= 100 ? (
                <CheckCircle className="w-3.5 h-3.5 text-aqi-good mt-0.5 shrink-0" />
              ) : result.predictedAQI <= 200 ? (
                <AlertTriangle className="w-3.5 h-3.5 text-aqi-moderate mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-aqi-hazardous mt-0.5 shrink-0" />
              )}
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                {result.healthAdvice}
              </p>
            </div>

            {/* Model Info */}
            <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
              <Info className="w-3 h-3" />
              {result.modelInfo.name} v{result.modelInfo.version} • Dominant: {result.dominantPollutant}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!result && !loading && (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <Calculator className="w-8 h-8 text-muted-foreground/30 mb-2" />
            <p className="text-xs text-muted-foreground">
              Enter pollutant concentrations to predict AQI
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AQIPredictorPanel;
