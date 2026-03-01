'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
} from 'recharts';
import { RideData, calculateMetrics, predictPrice } from '@/lib/data';
import { Trophy, CheckCircle2, Loader2 } from 'lucide-react';

interface PricingEngineProps {
  data: RideData[];
}

export default function PricingEngine({ data }: PricingEngineProps) {
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [modelsTrained, setModelsTrained] = useState(false);

  const [metrics, setMetrics] = useState<{
    rf: { rmse: number; mae: number; r2: number; accuracy: number } | null;
    xgb: { rmse: number; mae: number; r2: number; accuracy: number } | null;
    ensemble: { rmse: number; mae: number; r2: number; accuracy: number } | null;
  }>({
    rf: null,
    xgb: null,
    ensemble: null,
  });

  const handleTrainModels = () => {
    setIsTraining(true);
    setTrainingProgress(0);
    setModelsTrained(false);

    // Simulate training process
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setTrainingProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsTraining(false);
        setModelsTrained(true);
        setMetrics({
          rf: calculateMetrics(data, 'rf'),
          xgb: calculateMetrics(data, 'xgb'),
          ensemble: calculateMetrics(data, 'ensemble'),
        });
      }
    }, 100);
  };

  const scatterData = useMemo(() => {
    if (!modelsTrained) return [];
    // Sample 100 points for the scatter plot
    return data.slice(0, 100).map((row) => {
      const pred = predictPrice(
        row.distanceKm,
        row.timeOfDay,
        row.weather,
        row.highTrafficEvent,
        row.competitorSurgeActive,
        'ensemble'
      );
      return {
        actual: row.acceptedRidePrice,
        predicted: pred,
      };
    });
  }, [data, modelsTrained]);

  // Calculate OLS trendline for actual vs predicted
  const trendlineData = useMemo(() => {
    if (scatterData.length === 0) return [];
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    const n = scatterData.length;
    scatterData.forEach(d => {
      sumX += d.actual;
      sumY += d.predicted;
      sumXY += d.actual * d.predicted;
      sumX2 += d.actual * d.actual;
    });
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const minX = Math.min(...scatterData.map(d => d.actual));
    const maxX = Math.max(...scatterData.map(d => d.actual));

    return [
      { actual: minX, predicted: slope * minX + intercept },
      { actual: maxX, predicted: slope * maxX + intercept }
    ];
  }, [scatterData]);

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">AutoML Pricing Engine</h3>
            <p className="text-sm text-slate-500 mt-1">
              Train an ensemble of Random Forest and XGBoost models on historical ride data.
            </p>
          </div>
          <button
            onClick={handleTrainModels}
            disabled={isTraining}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isTraining ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Training... {trainingProgress}%
              </>
            ) : (
              'Train Models'
            )}
          </button>
        </div>

        {isTraining && (
          <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6 overflow-hidden">
            <div
              className="bg-indigo-600 h-2.5 rounded-full transition-all duration-100 ease-linear"
              style={{ width: `${trainingProgress}%` }}
            ></div>
          </div>
        )}

        {modelsTrained && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <ModelCard
              title="Random Forest"
              rmse={metrics.rf?.rmse}
              mae={metrics.rf?.mae}
              r2={metrics.rf?.r2}
              accuracy={metrics.rf?.accuracy}
            />
            <ModelCard
              title="XGBoost"
              rmse={metrics.xgb?.rmse}
              mae={metrics.xgb?.mae}
              r2={metrics.xgb?.r2}
              accuracy={metrics.xgb?.accuracy}
            />
            <ModelCard
              title="Ensemble (Champion)"
              rmse={metrics.ensemble?.rmse}
              mae={metrics.ensemble?.mae}
              r2={metrics.ensemble?.r2}
              accuracy={metrics.ensemble?.accuracy}
              isChampion
            />
          </div>
        )}
      </div>

      {modelsTrained && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Actual vs. Predicted Prices (Champion Model)
          </h3>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name="Actual Price"
                  unit="₹"
                  tick={{ fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  domain={['auto', 'auto']}
                />
                <YAxis
                  type="number"
                  dataKey="predicted"
                  name="Predicted Price"
                  unit="₹"
                  tick={{ fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Scatter name="Predictions" data={scatterData} fill="#10B981" opacity={0.6} />
                <Line
                  data={trendlineData}
                  dataKey="predicted"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                  activeDot={false}
                  name="OLS Trendline"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function ModelCard({
  title,
  rmse,
  mae,
  r2,
  accuracy,
  isChampion = false,
}: {
  title: string;
  rmse?: number;
  mae?: number;
  r2?: number;
  accuracy?: number;
  isChampion?: boolean;
}) {
  return (
    <div
      className={`relative p-6 rounded-xl border ${
        isChampion
          ? 'bg-indigo-50 border-indigo-200 shadow-md'
          : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      {isChampion && (
        <div className="absolute -top-3 -right-3 bg-yellow-400 text-yellow-900 p-1.5 rounded-full shadow-sm">
          <Trophy className="w-5 h-5" />
        </div>
      )}
      <div className="flex items-center gap-2 mb-4">
        {isChampion && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
        <h4 className={`font-semibold ${isChampion ? 'text-indigo-900' : 'text-slate-800'}`}>
          {title}
        </h4>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-1">Accuracy</p>
          <p className={`text-2xl font-mono font-bold ${isChampion ? 'text-emerald-600' : 'text-slate-900'}`}>
            {accuracy?.toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-1">R² Score</p>
          <p className="text-2xl font-mono font-bold text-slate-900">{r2?.toFixed(3)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-1">RMSE</p>
          <p className="text-xl font-mono font-semibold text-slate-700">{rmse?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-1">MAE</p>
          <p className="text-xl font-mono font-semibold text-slate-700">{mae?.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
