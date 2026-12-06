import React from 'react';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Activity, 
  UserCheck, 
  Clock, 
  MapPin, 
  ArrowUpRight,
  ShieldCheck,
  Radio
} from 'lucide-react';

export default function DashboardOverview({ cases, rescuers, setActiveTab }) {
  const totalReportsCount = cases.length;
  const newReportsCount = cases.filter(c => c.status === 'Report Submitted' || c.status === 'Responder Notified').length;
  const acceptedCasesCount = cases.filter(c => c.status === 'Case Accepted').length;
  const activeRescuesCount = cases.filter(c => c.status === 'Rescue in Progress' || c.status === 'Veterinary/Rescue Assistance').length;
  const resolvedCasesCount = cases.filter(c => c.status === 'Case Resolved').length;
  const totalRescuersCount = rescuers.length;
  const pendingRescuersCount = rescuers.filter(r => r.status === 'Pending').length;

  const latestCases = cases.slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 border border-slate-800 rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Real-Time Firestore Live Listener Active</span>
          </div>

          <h1 className="text-3xl font-extrabold font-heading text-white">
            AniCare Emergency Control Center
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Centralized incident dispatch monitoring real-time citizen emergency submissions, rescuer grid deployment, and automated AI triage accuracy.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setActiveTab('reports')}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            <span>View All Reports ({totalReportsCount})</span>
          </button>
          
          <button
            onClick={() => setActiveTab('map')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-colors flex items-center gap-2"
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Open Live Incident Map</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Total Real Reports */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">Total Reports</span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-slate-900 mt-2">{totalReportsCount}</p>
          <p className="text-[11px] text-slate-400 font-medium">Real Firestore records</p>
        </div>

        {/* New Reports */}
        <div className="bg-white p-5 rounded-3xl border border-amber-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">New Reports</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-amber-600 mt-2">{newReportsCount}</p>
          <p className="text-[11px] text-amber-700 font-medium">Awaiting response</p>
        </div>

        {/* Accepted Cases */}
        <div className="bg-white p-5 rounded-3xl border border-blue-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-blue-700">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">Accepted Cases</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-blue-600 mt-2">{acceptedCasesCount}</p>
          <p className="text-[11px] text-blue-700 font-medium">Rescuer assigned</p>
        </div>

        {/* Active Rescues */}
        <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">Active Rescues</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-emerald-700 mt-2">{activeRescuesCount}</p>
          <p className="text-[11px] text-emerald-700 font-medium">En route / Medical care</p>
        </div>

        {/* Resolved Cases */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-slate-800 mt-2">{resolvedCasesCount}</p>
          <p className="text-[11px] text-slate-400 font-medium">Safe resolution</p>
        </div>

        {/* Registered Rescuers */}
        <div className="bg-white p-5 rounded-3xl border border-purple-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-purple-700">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">Rescuers</span>
            <UserCheck className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-purple-700 mt-2">{totalRescuersCount}</p>
          <p className="text-[11px] text-purple-700 font-medium">
            {pendingRescuersCount > 0 ? `${pendingRescuersCount} pending approval` : 'Active personnel'}
          </p>
        </div>
      </div>

      {/* Main Content Split: Live Feed & Rescuer Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Recent Live Incident Submissions */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-slate-900 text-sm font-heading flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Recent Emergency Submissions Stream</span>
            </h3>

            <button
              onClick={() => setActiveTab('reports')}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>View All ({totalReportsCount})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {totalReportsCount === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs space-y-3">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="font-extrabold text-slate-800 text-sm">No emergency reports yet.</p>
              <p className="text-slate-500 max-w-sm mx-auto">
                Citizen emergency reports submitted via http://localhost:5173 will populate this live stream automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {latestCases.map((incident) => (
                <div key={incident.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-100/80 transition-colors">
                  <div className="flex items-center gap-3">
                    {incident.photoUrl ? (
                      <img src={incident.photoUrl} alt={incident.animalType} className="w-12 h-12 rounded-xl object-cover border border-slate-300" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg">
                        🐾
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-sm font-heading">{incident.animalType}</span>
                        <span className="font-mono text-[11px] text-emerald-800 font-bold">#{incident.trackingCode}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          incident.urgency === 'High' ? 'bg-red-100 text-red-800' : incident.urgency === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {incident.urgency}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{incident.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                      {incident.status}
                    </span>
                    <button
                      onClick={() => setActiveTab('reports')}
                      className="text-xs font-bold text-emerald-800 hover:underline"
                    >
                      Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Registered Personnel & System Status */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-sm font-heading flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Rescuer Verification Summary</span>
              </h3>
            </div>

            {totalRescuersCount === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs space-y-2">
                <UserCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-extrabold text-slate-800">No registered rescuers yet.</p>
                <button
                  onClick={() => setActiveTab('rescuers')}
                  className="text-xs text-emerald-800 font-bold underline"
                >
                  Register First Rescuer →
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-medium">Total Registered Rescuers</span>
                  <span className="font-extrabold text-slate-900 font-heading text-sm">{totalRescuersCount}</span>
                </div>
                
                {pendingRescuersCount > 0 && (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl flex justify-between items-center text-xs font-bold">
                    <span>Pending Applications</span>
                    <span className="bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full text-xs font-extrabold">
                      {pendingRescuersCount}
                    </span>
                  </div>
                )}

                <button
                  onClick={() => setActiveTab('rescuers')}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition-colors text-center"
                >
                  Manage Rescuer Approvals →
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
