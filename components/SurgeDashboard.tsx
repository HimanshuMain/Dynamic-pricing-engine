'use client';

import { useState, useMemo } from 'react';
import { Weather, predictPrice } from '@/lib/data';
import { TrendingUp, DollarSign, Activity, CloudRain, Car, Clock } from 'lucide-react';

export default function SurgeDashboard() {
  const [distance, setDistance] = useState<number>(10);
  const [timeOfDay, setTimeOfDay] = useState<number>(14);
  const [weather, setWeather] = useState<Weather>('Clear');
  const [highTraffic, setHighTraffic] = useState<boolean>(false);
  const [competitorSurge, setCompetitorSurge] = useState<boolean>(false);

  const [recommendedPrice, setRecommendedPrice] = useState<number | null>(null);

  const staticBasePrice = useMemo(() => {
    return parseFloat((distance * 20).toFixed(2));
  }, [distance]);

  const handleCalculate = () => {
    const price = predictPrice(
      distance,
      timeOfDay,
      weather,
      highTraffic ? 1 : 0,
      competitorSurge ? 1 : 0,
      'ensemble'
    );
    setRecommendedPrice(price);
  };

  const revenueLift = useMemo(() => {
    if (recommendedPrice === null) return '0.0';
    return (((recommendedPrice - staticBasePrice) / staticBasePrice) * 100).toFixed(1);
  }, [recommendedPrice, staticBasePrice]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Controls Panel */}
      <div className="lg:col-span-4 space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="mb-8">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-indigo-600" />
            Live Simulator
          </h3>
          <p className="text-sm text-slate-500 mt-1">Adjust current market conditions</p>
        </div>

        <div className="space-y-6">
          {/* Distance Slider */}
          <div>
            <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-3">
              <span className="flex items-center gap-2">
                <Car className="w-4 h-4 text-slate-400" />
                Distance (Km)
              </span>
              <span className="font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">
                {distance} km
              </span>
            </label>
            <input
              type="range"
              min="1"
              max="50"
              step="1"
              value={distance}
              onChange={(e) => setDistance(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Time Slider */}
          <div>
            <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-3">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                Time of Day
              </span>
              <span className="font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">
                {timeOfDay}:00
              </span>
            </label>
            <input
              type="range"
              min="0"
              max="23"
              step="1"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Weather Select */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
              <CloudRain className="w-4 h-4 text-slate-400" />
              Weather Condition
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Clear', 'Rain', 'Snow'].map((w) => (
                <button
                  key={w}
                  onClick={() => setWeather(w as Weather)}
                  className={`py-2 px-3 text-sm font-medium rounded-lg border transition-all ${
                    weather === w
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                High Traffic Event
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={highTraffic}
                  onChange={(e) => setHighTraffic(e.target.checked)}
                />
                <div
                  className={`block w-10 h-6 rounded-full transition-colors ${
                    highTraffic ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                ></div>
                <div
                  className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    highTraffic ? 'transform translate-x-4' : ''
                  }`}
                ></div>
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                Competitor Surge Active
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={competitorSurge}
                  onChange={(e) => setCompetitorSurge(e.target.checked)}
                />
                <div
                  className={`block w-10 h-6 rounded-full transition-colors ${
                    competitorSurge ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                ></div>
                <div
                  className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    competitorSurge ? 'transform translate-x-4' : ''
                  }`}
                ></div>
              </div>
            </label>
          </div>

          <button
            onClick={handleCalculate}
            className="w-full mt-8 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3.5 px-6 rounded-xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            Calculate Optimal Price
          </button>
        </div>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Static Price Card */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <DollarSign className="w-32 h-32" />
            </div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Static Base Price
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-slate-900">
                ₹{staticBasePrice.toFixed(2)}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-4">
              Standard rate based on distance (₹20/km)
            </p>
          </div>

          {/* ML Price Card */}
          <div className="bg-indigo-600 p-8 rounded-2xl shadow-lg border border-indigo-500 flex flex-col justify-center relative overflow-hidden text-white">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Activity className="w-32 h-32" />
            </div>
            <p className="text-sm font-semibold text-indigo-200 uppercase tracking-wider mb-2">
              ML Recommended Price
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold">
                {recommendedPrice !== null ? `₹${recommendedPrice.toFixed(2)}` : '---'}
              </span>
            </div>
            <p className="text-sm text-indigo-200 mt-4">
              Dynamic pricing via Ensemble Model
            </p>
          </div>
        </div>

        {/* Revenue Lift Card */}
        <div className="bg-emerald-50 p-8 rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-800 uppercase tracking-wider mb-2">
              Projected Revenue Lift
            </p>
            <div className="flex items-center gap-3">
              <span className="text-5xl font-bold text-emerald-600">
                {recommendedPrice !== null ? `+${revenueLift}%` : '---'}
              </span>
              {recommendedPrice !== null && parseFloat(revenueLift) > 0 && (
                <TrendingUp className="w-8 h-8 text-emerald-500" />
              )}
            </div>
            <p className="text-sm text-emerald-700 mt-2">
              Increase in revenue per ride compared to static pricing
            </p>
          </div>
          
          <div className="hidden md:flex flex-col items-end justify-center">
            <div className="text-right">
              <p className="text-sm text-emerald-700 mb-1">Surge Multiplier</p>
              <p className="text-3xl font-mono font-bold text-emerald-800">
                {recommendedPrice !== null
                  ? `${(recommendedPrice / staticBasePrice).toFixed(2)}x`
                  : '---'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
