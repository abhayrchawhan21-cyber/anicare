import React, { useState } from 'react';
import { 
  FileText, 
  MapPin, 
  Phone, 
  User, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Navigation,
  Compass,
  Filter,
  Eye,
  Lock
} from 'lucide-react';

export default function EmergencyReports({ cases, onUpdateStatus, rescuers, onAssignRescuer }) {
  const [filterAnimal, setFilterAnimal] = useState('All');
  const [filterUrgency, setFilterUrgency] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const [selectedCaseTimeline, setSelectedCaseTimeline] = useState(null);

  const filteredCases = cases.filter(c => {
    if (filterAnimal !== 'All' && c.animalType !== filterAnimal) return false;
    if (filterUrgency !== 'All' && c.urgency !== filterUrgency) return false;
    if (filterStatus !== 'All' && c.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header & Filter Controls */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-extrabold font-heading text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <span>Real Firestore Emergency Reports ({cases.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live telemetry stream of citizen emergency reports, AI vision triage ratings, and spatial accuracy records.
            </p>
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <Filter className="w-4 h-4 text-emerald-600" />
            <span>Filters:</span>
          </div>

          <select
            value={filterAnimal}
            onChange={(e) => setFilterAnimal(e.target.value)}
            className="p-2 border border-slate-200 rounded-xl bg-slate-50 font-semibold outline-none"
          >
            <option value="All">All Species</option>
            <option value="Dog">Dogs</option>
            <option value="Bird">Birds</option>
            <option value="Cat">Cats</option>
            <option value="Cattle">Cattle</option>
            <option value="Monkey">Monkeys</option>
            <option value="Wildlife">Wildlife</option>
          </select>

          <select
            value={filterUrgency}
            onChange={(e) => setFilterUrgency(e.target.value)}
            className="p-2 border border-slate-200 rounded-xl bg-slate-50 font-semibold outline-none"
          >
            <option value="All">All Urgencies</option>
            <option value="High">High Urgency</option>
            <option value="Medium">Medium Urgency</option>
            <option value="Low">Low Urgency</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border border-slate-200 rounded-xl bg-slate-50 font-semibold outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Report Submitted">Report Submitted</option>
            <option value="Case Accepted">Case Accepted</option>
            <option value="Rescue in Progress">Rescue in Progress</option>
            <option value="Veterinary/Rescue Assistance">Veterinary Care</option>
            <option value="Case Resolved">Case Resolved</option>
          </select>
        </div>
      </div>

      {/* Reports List */}
      {filteredCases.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200 space-y-3">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-slate-800 text-base">No emergency reports yet.</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {cases.length === 0 
              ? 'When citizens submit emergency reports on http://localhost:5173, they will appear here live via Firestore snapshot listeners.'
              : 'No reports match the selected filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCases.map((incident) => (
            <div key={incident.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4 hover:shadow-md transition-shadow">
              
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    #{incident.trackingCode || incident.id}
                  </span>
                  
                  <span className="font-extrabold text-slate-900 text-base font-heading">
                    {incident.animalType} {incident.animalSubcategory ? `(${incident.animalSubcategory})` : ''}
                  </span>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    incident.urgency === 'High' ? 'bg-red-100 text-red-800 border border-red-200' : incident.urgency === 'Medium' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}>
                    {incident.urgency} Urgency
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">
                    {incident.status}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(incident.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Main Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Photo Column */}
                <div className="md:col-span-3">
                  {incident.photoUrl ? (
                    <img
                      src={incident.photoUrl}
                      alt={incident.animalType}
                      className="w-full h-44 rounded-2xl object-cover border border-slate-200 shadow-inner"
                    />
                  ) : (
                    <div className="w-full h-44 rounded-2xl bg-slate-100 flex flex-col items-center justify-center text-slate-400 space-y-1 border border-slate-200">
                      <span className="text-3xl">🐾</span>
                      <span className="text-xs font-semibold">No Image Provided</span>
                    </div>
                  )}
                </div>

                {/* Details & AI Column */}
                <div className="md:col-span-6 space-y-3">
                  {/* Injury Description */}
                  {incident.injuryDescription && (
                    <div className="text-xs space-y-1">
                      <span className="font-bold text-slate-700">Citizen Observation:</span>
                      <p className="text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 leading-relaxed">
                        {incident.injuryDescription}
                      </p>
                    </div>
                  )}

                  {/* AI Vision Assessment */}
                  {incident.aiAssessment && (
                    <div className="bg-emerald-950/90 text-white p-3.5 rounded-2xl border border-emerald-800 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-emerald-300 font-bold">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          <span>AI Vision Analysis</span>
                        </span>
                        {incident.aiAssessment.confidenceScore && (
                          <span className="text-[11px] bg-emerald-800 px-2 py-0.5 rounded font-mono">
                            {(incident.aiAssessment.confidenceScore * 100).toFixed(0)}% Match
                          </span>
                        )}
                      </div>
                      <p className="font-extrabold text-white text-xs">{incident.aiAssessment.detectedDiagnosis}</p>
                      {incident.aiAssessment.recommendedFirstAid && (
                        <p className="text-[11px] text-emerald-200/90 leading-relaxed">
                          First Aid: {incident.aiAssessment.recommendedFirstAid}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Location Info */}
                  <div className="text-xs space-y-1">
                    <span className="font-bold text-slate-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span>GPS Coordinates & Street Address:</span>
                    </span>
                    <p className="text-slate-800 font-medium">
                      {incident.address || `Lat: ${incident.latitude}, Lng: ${incident.longitude}`}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono">
                      <span>Lat: {incident.latitude?.toFixed(5)}</span>
                      <span>Lng: {incident.longitude?.toFixed(5)}</span>
                      <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-sans">
                        Accuracy: ±{incident.gpsAccuracy || 10}m
                      </span>
                    </div>
                  </div>
                </div>

                {/* Reporter & Action Column */}
                <div className="md:col-span-3 space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                  {/* Reporter Privacy Info */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-slate-800 border-b border-slate-200 pb-1">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-emerald-600" /> Reporter Info
                      </span>
                      {incident.privacyConsent === false && (
                        <span className="text-[9px] font-bold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> Anonymous
                        </span>
                      )}
                    </div>

                    {incident.privacyConsent !== false ? (
                      <div className="space-y-1 text-slate-700">
                        <p className="font-bold text-slate-900">{incident.reporterName || 'Citizen'}</p>
                        {incident.reporterPhone && (
                          <p className="flex items-center gap-1 text-slate-600">
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <strong>{incident.reporterPhone}</strong>
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-500 italic text-[11px] leading-relaxed">
                        Citizen opted for anonymous submission. Reporter details hidden per privacy policy.
                      </p>
                    )}
                  </div>

                  {/* Rescuer Assignment */}
                  <div className="space-y-1 pt-2 border-t border-slate-200">
                    <span className="font-bold text-slate-800 block">Assigned Responder:</span>
                    <p className="text-slate-900 font-semibold">
                      {incident.assignedRescuerName || 'Unassigned'}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 space-y-2">
                    <button
                      onClick={() => setSelectedCaseTimeline(incident)}
                      className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition-colors text-center flex items-center justify-center gap-1 text-[11px]"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Status Timeline Log
                    </button>

                    {incident.status !== 'Case Resolved' && (
                      <button
                        onClick={() => onUpdateStatus(incident.id || incident.trackingCode, 'Case Resolved', 'Resolved administratively via Admin Control Center')}
                        className="w-full py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow transition-colors text-center flex items-center justify-center gap-1 text-[11px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Case Resolved
                      </button>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

      {/* Timeline Modal */}
      {selectedCaseTimeline && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base font-heading">
                Status History Timeline (#{selectedCaseTimeline.trackingCode})
              </h3>
              <button
                onClick={() => setSelectedCaseTimeline(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {selectedCaseTimeline.timeline?.map((step, idx) => (
                <div key={idx} className="flex gap-3 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0 mt-1"></div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{step.status}</span>
                      <span className="text-[10px] text-slate-400">{new Date(step.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-600">{step.note}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedCaseTimeline(null)}
              className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
