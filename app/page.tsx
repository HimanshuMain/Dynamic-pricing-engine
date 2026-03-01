'use client';

import { useState, useEffect, useRef } from 'react';
import { generateSyntheticData, RideData, Weather } from '@/lib/data';
import MarketAnalysis from '@/components/MarketAnalysis';
import PricingEngine from '@/components/PricingEngine';
import SurgeDashboard from '@/components/SurgeDashboard';
import { BarChart3, BrainCircuit, Zap, UploadCloud, FileText } from 'lucide-react';
import Papa from 'papaparse';

export default function Home() {
  const [data, setData] = useState<RideData[]>([]);
  const [activeTab, setActiveTab] = useState<'market' | 'engine' | 'surge'>('market');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Generate data on mount
    setData(generateSyntheticData(2000));
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const parsedData: RideData[] = results.data.map((row: any, index: number) => ({
            id: index,
            timeOfDay: row.Time_of_Day || row.timeOfDay || 0,
            distanceKm: row.Distance_Km || row.distanceKm || row.Distance_Miles || row.distanceMiles || 0,
            weather: (row.Weather || row.weather || 'Clear') as Weather,
            highTrafficEvent: (row.High_Traffic_Event || row.highTrafficEvent || 0) as 0 | 1,
            competitorSurgeActive: (row.Competitor_Surge_Active || row.competitorSurgeActive || 0) as 0 | 1,
            acceptedRidePrice: row.Accepted_Ride_Price || row.acceptedRidePrice || 0,
          }));
          setData(parsedData);
        } catch (error) {
          console.error('Error parsing CSV:', error);
          alert('Failed to parse CSV. Please ensure it has the correct columns.');
        } finally {
          setIsUploading(false);
        }
      },
      error: (error) => {
        console.error('CSV Parse Error:', error);
        setIsUploading(false);
      }
    });
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
              Dynamic Pricing Optimization Engine
            </h1>
            <p className="text-lg text-slate-600 max-w-3xl">
              Enterprise-grade market analysis, automated model training, and live surge pricing simulation.
            </p>
          </div>
          
          <div className="flex-shrink-0 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center min-w-[250px]">
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-4 py-2 rounded-lg font-medium transition-colors w-full justify-center"
            >
              {isUploading ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-700"></div> : <UploadCloud className="w-4 h-4" />}
              {isUploading ? 'Uploading...' : 'Upload Custom CSV'}
            </button>
            <p className="text-xs text-slate-500 mt-2 text-center">
              Or using {data.length} synthetic rows
            </p>
          </div>
        </header>

        {/* Tabs Navigation */}
        <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-xl mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('market')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'market'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Market Analysis (EDA)
          </button>
          <button
            onClick={() => setActiveTab('engine')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'engine'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            Pricing Engine (AutoML)
          </button>
          <button
            onClick={() => setActiveTab('surge')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'surge'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Zap className="w-4 h-4" />
            Surge Dashboard
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {data.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <>
              {activeTab === 'market' && <MarketAnalysis data={data} />}
              {activeTab === 'engine' && <PricingEngine data={data} />}
              {activeTab === 'surge' && <SurgeDashboard />}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
