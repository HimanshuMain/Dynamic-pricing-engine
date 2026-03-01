'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter,
  LineChart,
  Line,
  ComposedChart,
  Legend,
} from 'recharts';
import { RideData } from '@/lib/data';

interface MarketAnalysisProps {
  data: RideData[];
}

export default function MarketAnalysis({ data }: MarketAnalysisProps) {
  const avgPriceByWeather = useMemo(() => {
    const weatherGroups: Record<string, { sum: number; count: number }> = {
      Clear: { sum: 0, count: 0 },
      Rain: { sum: 0, count: 0 },
      Snow: { sum: 0, count: 0 },
    };

    data.forEach((row) => {
      weatherGroups[row.weather].sum += row.acceptedRidePrice;
      weatherGroups[row.weather].count += 1;
    });

    return Object.keys(weatherGroups).map((weather) => ({
      weather,
      avgPrice: weatherGroups[weather].count
        ? parseFloat((weatherGroups[weather].sum / weatherGroups[weather].count).toFixed(2))
        : 0,
    }));
  }, [data]);

  const avgPriceByTime = useMemo(() => {
    const timeGroups: Record<number, { sum: number; count: number }> = {};
    for (let i = 0; i < 24; i++) timeGroups[i] = { sum: 0, count: 0 };

    data.forEach((row) => {
      timeGroups[row.timeOfDay].sum += row.acceptedRidePrice;
      timeGroups[row.timeOfDay].count += 1;
    });

    return Object.keys(timeGroups).map((time) => ({
      time: parseInt(time),
      avgPrice: timeGroups[parseInt(time)].count
        ? parseFloat((timeGroups[parseInt(time)].sum / timeGroups[parseInt(time)].count).toFixed(2))
        : 0,
    }));
  }, [data]);

  const { scatterClear, scatterRain, scatterSnow, trendlineData } = useMemo(() => {
    const sample = data.slice(0, 300);
    
    const clear = sample.filter(r => r.weather === 'Clear').map(r => ({ distance: r.distanceKm, price: r.acceptedRidePrice }));
    const rain = sample.filter(r => r.weather === 'Rain').map(r => ({ distance: r.distanceKm, price: r.acceptedRidePrice }));
    const snow = sample.filter(r => r.weather === 'Snow').map(r => ({ distance: r.distanceKm, price: r.acceptedRidePrice }));

    // Calculate OLS trendline
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    const n = sample.length;
    if (n > 0) {
      sample.forEach(d => {
        sumX += d.distanceKm;
        sumY += d.acceptedRidePrice;
        sumXY += d.distanceKm * d.acceptedRidePrice;
        sumX2 += d.distanceKm * d.distanceKm;
      });
      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;

      const minX = Math.min(...sample.map(d => d.distanceKm));
      const maxX = Math.max(...sample.map(d => d.distanceKm));

      return {
        scatterClear: clear,
        scatterRain: rain,
        scatterSnow: snow,
        trendlineData: [
          { distance: minX, price: slope * minX + intercept },
          { distance: maxX, price: slope * maxX + intercept }
        ]
      };
    }
    return { scatterClear: [], scatterRain: [], scatterSnow: [], trendlineData: [] };
  }, [data]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Average Price by Weather</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgPriceByWeather}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="weather" tick={{ fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`₹${value}`, 'Avg Price']}
                />
                <Bar dataKey="avgPrice" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Average Price by Time of Day</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={avgPriceByTime}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="time" tick={{ fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`₹${value}`, 'Avg Price']}
                  labelFormatter={(label) => `${label}:00`}
                />
                <Line type="monotone" dataKey="avgPrice" stroke="#10B981" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Distance vs. Price (Sampled)</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                type="number"
                dataKey="distance"
                name="Distance"
                unit=" km"
                tick={{ fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="price"
                name="Price"
                unit="₹"
                tick={{ fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Scatter name="Clear" data={scatterClear} fill="#3B82F6" opacity={0.6} />
              <Scatter name="Rain" data={scatterRain} fill="#8B5CF6" opacity={0.6} />
              <Scatter name="Snow" data={scatterSnow} fill="#F43F5E" opacity={0.6} />
              <Line
                data={trendlineData}
                dataKey="price"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
                activeDot={false}
                name="Overall Trend"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
