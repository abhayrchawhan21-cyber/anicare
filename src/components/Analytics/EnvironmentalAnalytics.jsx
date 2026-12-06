import React, { useState, useEffect } from 'react';
import { subscribeToCases } from '../../services/dbService';
import { EVS_PROJECT_METRICS } from '../../data/mockData';
import { 
  BarChart3, 
  ShieldAlert, 
  Leaf, 
  MapPin, 
  TrendingUp, 
  Award, 
  Download,
  Info,
  CheckCircle2,
  FileText
} from 'lucide-react';

export default function EnvironmentalAnalytics() {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToCases(setCases);
    return () => unsubscribe && unsubscribe();
  }, []);

  // Compute live species counts directly from REAL database
  const dogCount = cases.filter(c => c.animalType === 'Dog').length;
  const catCount = cases.filter(c => c.animalType === 'Cat').length;
  const birdCount = cases.filter(c => c.animalType === 'Bird').length;
  const cattleCount = cases.filter(c => c.animalType === 'Cattle').length;
  const monkeyCount = cases.filter(c => c.animalType === 'Monkey').length;
  const wildlifeCount = cases.filter(c => c.animalType === 'Wildlife').length;

  const highUrgencyCount = cases.filter(c => c.urgency === 'High').length;
  const mediumUrgencyCount = cases.filter(c => c.urgency === 'Medium').length;
  const lowUrgencyCount = cases.filter(c => c.urgency === 'Low').length;

  const resolvedCount = cases.filter(c => c.status === 'Case Resolved').length;
  const activeCount = cases.filter(c => c.status !== 'Case Resolved').length;
  const totalCasesCount = cases.length;

  const livesSavedPercent = totalCasesCount > 0 
    ? ((resolvedCount / totalCasesCount) * 100).toFixed(1) 
    : '0.0';

  const exportSummaryReport = () => {
    const summaryText = `AniCare Real-Time Rescue Analytics Report
Generated: ${new Date().toLocaleString()}

==================================================
1. REAL-TIME OVERALL METRICS
Total Live Emergency Incidents Logged: ${totalCasesCount}
Resolved Rescue Cases: ${resolvedCount} (${livesSavedPercent}%)
Active Dispatches: ${activeCount}

2. REAL SPECIES DISTRIBUTION BREAKDOWN
- Dogs: ${dogCount}
- Birds & Raptors: ${birdCount}
- Cats: ${catCount}
- Cattle / Large Herbivores: ${cattleCount}
- Monkeys: ${monkeyCount}
- Wildlife: ${wildlifeCount}

3. URGENCY SEVERITY TRIAGING
- High Urgency: ${highUrgencyCount}
- Medium Urgency: ${mediumUrgencyCount}
- Low Urgency: ${lowUrgencyCount}

==================================================
AniCare Real Data Stream Engine
`;

    const blob = new Blob([summaryText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AniCare_Analytics_Report_${Date.now()}.txt`;
    a.click();
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-extrabold font-heading text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-600" />
            <span>Real-Time Rescue Analytics</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Metrics update dynamically as citizens and rescuers log live incidents.
          </p>
        </div>

        <button
          onClick={exportSummaryReport}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export Analytics Report</span>
        </button>
      </div>

      {/* Top Real Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Reports Logged</p>
          <p className="text-3xl font-extrabold font-heading text-slate-900 mt-2">{totalCasesCount}</p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">Real database records</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Resolution Rate</p>
          <p className="text-3xl font-extrabold font-heading text-emerald-600 mt-2">{livesSavedPercent}%</p>
          <p className="text-[11px] text-slate-400 mt-1">{resolvedCount} of {totalCasesCount} resolved</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Dispatches</p>
          <p className="text-3xl font-extrabold font-heading text-amber-600 mt-2">{activeCount}</p>
          <p className="text-[11px] text-slate-400 mt-1">Under active rescue</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">High Urgency Cases</p>
          <p className="text-3xl font-extrabold font-heading text-red-600 mt-2">{highUrgencyCount}</p>
          <p className="text-[11px] text-slate-400 mt-1">Immediate trauma dispatch</p>
        </div>
      </div>

      {totalCasesCount === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200 space-y-3">
          <BarChart3 className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-slate-800 text-base font-heading">No Real Incident Data Yet</h3>
          <p className="text-xs max-w-md mx-auto text-slate-600">
            Submit a real citizen report using the "Report Injured Animal" button to populate real-time analytics.
          </p>
        </div>
      ) : (
        /* Two Column Section: Species Breakdown & Urgency Triaging */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left: Species Distribution */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-4">
            <h3 className="font-bold text-slate-900 text-sm font-heading flex items-center justify-between">
              <span>Real Species Distribution Breakdown</span>
              <span className="text-xs text-slate-400">Total: {totalCasesCount} cases</span>
            </h3>

            <div className="space-y-3 pt-2 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>🐕 Dogs</span>
                  <span>{dogCount} cases ({totalCasesCount ? Math.round((dogCount / totalCasesCount) * 100) : 0}%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: `${totalCasesCount ? (dogCount / totalCasesCount) * 100 : 0}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>🦅 Birds & Raptors</span>
                  <span>{birdCount} cases ({totalCasesCount ? Math.round((birdCount / totalCasesCount) * 100) : 0}%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${totalCasesCount ? (birdCount / totalCasesCount) * 100 : 0}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>🐈 Cats</span>
                  <span>{catCount} cases ({totalCasesCount ? Math.round((catCount / totalCasesCount) * 100) : 0}%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-600 rounded-full transition-all" style={{ width: `${totalCasesCount ? (catCount / totalCasesCount) * 100 : 0}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>🐄 Cattle</span>
                  <span>{cattleCount} cases ({totalCasesCount ? Math.round((cattleCount / totalCasesCount) * 100) : 0}%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-700 rounded-full transition-all" style={{ width: `${totalCasesCount ? (cattleCount / totalCasesCount) * 100 : 0}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>🐒 Monkeys & Wildlife</span>
                  <span>{monkeyCount + wildlifeCount} cases ({totalCasesCount ? Math.round(((monkeyCount + wildlifeCount) / totalCasesCount) * 100) : 0}%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-700 rounded-full transition-all" style={{ width: `${totalCasesCount ? ((monkeyCount + wildlifeCount) / totalCasesCount) * 100 : 0}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Urgency Severity Distribution */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-4">
            <h3 className="font-bold text-slate-900 text-sm font-heading flex items-center justify-between">
              <span>Real Urgency Severity Triaging</span>
              <span className="text-xs text-slate-400">Database Breakdown</span>
            </h3>

            <div className="space-y-4 pt-2 text-xs">
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-600"></span>
                  <span className="font-bold text-red-900">High Urgency Cases</span>
                </div>
                <span className="font-extrabold text-red-800 text-base font-heading">{highUrgencyCount}</span>
              </div>

              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-600"></span>
                  <span className="font-bold text-amber-900">Medium Urgency Cases</span>
                </div>
                <span className="font-extrabold text-amber-800 text-base font-heading">{mediumUrgencyCount}</span>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
                  <span className="font-bold text-emerald-900">Low Urgency Cases</span>
                </div>
                <span className="font-extrabold text-emerald-800 text-base font-heading">{lowUrgencyCount}</span>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
