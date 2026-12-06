import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { subscribeToCases, normalizeCaseStatus, isCaseCompleted } from '../../services/dbService';
import { EASE_SMOOTH, AnimatedProgressBar } from '../Motion/MotionPrimitives';
import { 
  Search, 
  Clock, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  AlertTriangle, 
  Shield, 
  Sparkles, 
  ChevronRight,
  User,
  Heart,
  ExternalLink
} from 'lucide-react';

export default function CaseTracker({ initialSearchCode = '' }) {
  const [cases, setCases] = useState([]);
  const [searchCode, setSearchCode] = useState(initialSearchCode);
  const [selectedCase, setSelectedCase] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToCases((updatedCases) => {
      setCases(updatedCases);
      if (updatedCases.length > 0) {
        if (initialSearchCode) {
          const match = updatedCases.find(c => c.trackingCode.toLowerCase() === initialSearchCode.toLowerCase());
          if (match) setSelectedCase(match);
        } else if (!selectedCase) {
          setSelectedCase(updatedCases[0]);
        }
      }
    });
    return () => unsubscribe && unsubscribe();
  }, [initialSearchCode]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchCode.trim()) return;
    const match = cases.find(c => 
      c.trackingCode.toLowerCase().includes(searchCode.trim().toLowerCase()) ||
      c.id.toLowerCase().includes(searchCode.trim().toLowerCase())
    );
    if (match) {
      setSelectedCase(match);
    } else {
      alert(`No emergency record found with tracking code "${searchCode}".`);
    }
  };

  const statusSteps = [
    { key: "Request Received", label: "Request Received", icon: "📝" },
    { key: "Rescuer Assigned", label: "Rescuer Assigned", icon: "🤝" },
    { key: "On The Way", label: "On The Way", icon: "🚑" },
    { key: "Animal Rescued", label: "Animal Rescued", icon: "🐾" },
    { key: "Medical Treatment", label: "Medical Treatment", icon: "🏥" },
    { key: "Rescue Completed", label: "Rescue Completed", icon: "✅" }
  ];

  const getStepIndex = (statusStr) => {
    const normalized = normalizeCaseStatus(statusStr);
    const idx = statusSteps.findIndex(s => s.key === normalized);
    return idx === -1 ? 0 : idx;
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-emerald-700/50">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-200 text-xs font-bold border border-emerald-600/50">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            <span>Real-Time Incident Tracking Grid</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold font-heading text-white">
            Track Emergency Rescue Status
          </h2>

          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Enter your unique incident tracking code to follow live dispatch updates, assigned responder contact details, and veterinary care progress.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex gap-2 max-w-md pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Enter Tracking Code (e.g. ANI-2026-1001)"
                className="w-full pl-9 pr-3 py-3 bg-white/10 border border-white/20 rounded-2xl text-xs text-white placeholder-slate-400 focus:bg-white/20 focus:outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-2xl shadow transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Main Grid: Case Selector & Active Status Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Reported Cases List */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center justify-between pb-3 border-b border-slate-100 font-heading">
            <span>Real Database Reports ({cases.length})</span>
            <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded">Live Stream</span>
          </h3>

          <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
            {cases.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs space-y-2">
                <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-700">No Incidents Logged Yet</p>
                <p>Submit a report using the emergency modal to track progress live.</p>
              </div>
            ) : (
              cases.map((incident) => {
                const isSelected = selectedCase?.id === incident.id;
                return (
                  <motion.div
                    key={incident.id}
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedCase(incident)}
                    className={`p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/80 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80'
                    }`}
                  >
                    <div className="flex gap-3">
                      {incident.photoUrl ? (
                        <img
                          src={incident.photoUrl}
                          alt={incident.animalType}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-900"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center text-xl shrink-0">
                          🐾
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-slate-400">#{incident.trackingCode}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            incident.urgency === 'High' ? 'bg-red-100 text-red-700' : incident.urgency === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {incident.urgency}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-xs truncate mt-0.5">
                          {incident.animalType} ({incident.animalSubcategory || 'Street'})
                        </h4>

                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {incident.injuryDescription}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                          <span className="font-semibold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-100">
                            {incident.status}
                          </span>
                          <span>{new Date(incident.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Col: Selected Case Deep Dive & Timeline */}
        <div className="lg:col-span-8 space-y-6">
          <AnimatePresence mode="wait">
          {selectedCase ? (
            <motion.div
              key={selectedCase.id || selectedCase.trackingCode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE_SMOOTH }}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-6"
            >
              {/* Header card info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      #{selectedCase.trackingCode}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      selectedCase.urgency === 'High' ? 'bg-red-600 text-white' : selectedCase.urgency === 'Medium' ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                    }`}>
                      {selectedCase.urgency} Urgency Level
                    </span>
                  </div>

                  <h3 className="text-xl md:text-2xl font-extrabold font-heading text-slate-900 mt-2">
                    {selectedCase.animalType} Rescue Report
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {selectedCase.address}
                  </p>
                </div>

                <div className="text-right sm:text-right text-xs text-slate-500">
                  <p className="font-medium">Reported on:</p>
                  <p className="font-bold text-slate-800">{new Date(selectedCase.createdAt).toLocaleString()}</p>
                </div>
              </div>

              {/* Status Sequence Pipeline Graphic */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-700" /> Rescue Workflow Progress Tracker
                  </h4>
                  <span className="text-[11px] font-bold text-[#07865F]">
                    Step {getStepIndex(selectedCase.status) + 1} / {statusSteps.length}
                  </span>
                </div>

                <AnimatedProgressBar
                  percent={((getStepIndex(selectedCase.status) + 1) / statusSteps.length) * 100}
                  heightClass="h-2"
                />

                <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {statusSteps.map((stepItem, idx) => {
                    const currentIdx = getStepIndex(selectedCase.status);
                    const isCompleted = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <motion.div
                        key={stepItem.key}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: isCompleted ? 1 : 0.6, y: 0, scale: isCurrent ? 1.03 : 1 }}
                        transition={{ duration: 0.25, delay: idx * 0.04, ease: EASE_SMOOTH }}
                        className={`p-3 rounded-xl border text-center transition-colors ${
                          isCurrent
                            ? 'bg-emerald-800 text-white border-emerald-800 shadow-md ring-2 ring-emerald-400/40 font-bold'
                            : isCompleted
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-200 font-semibold'
                            : 'bg-white text-slate-400 border-slate-200'
                        }`}
                      >
                        <div className="text-lg mb-1">{stepItem.icon}</div>
                        <p className="text-[10px] leading-tight font-medium">{stepItem.label}</p>
                        {isCompleted && (
                          <CheckCircle2 className={`w-3.5 h-3.5 mx-auto mt-1 ${isCurrent ? 'text-amber-300' : 'text-emerald-600'}`} />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Incident Details & Photo Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Photo Preview */}
                {selectedCase.photoUrl ? (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 h-64 bg-slate-900 relative">
                    <img
                      src={selectedCase.photoUrl}
                      alt={selectedCase.animalType}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] text-white font-mono">
                      GPS Lock: ±{selectedCase.gpsAccuracy || 10}m accuracy
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 h-64 bg-slate-100 flex items-center justify-center text-4xl text-slate-400">
                    🐾
                  </div>
                )}

                {/* Injury details */}
                <div className="space-y-4 text-xs">
                  <div>
                    <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Visible Injury Description</h5>
                    <p className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 mt-1 leading-relaxed">
                      {selectedCase.injuryDescription}
                    </p>
                  </div>

                  {selectedCase.emergencyNotes && (
                    <div>
                      <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Emergency Landmark Notes</h5>
                      <p className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-amber-900 mt-1">
                        {selectedCase.emergencyNotes}
                      </p>
                    </div>
                  )}

                  {/* Assigned Rescuer Box */}
                  <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl space-y-2">
                    <h5 className="font-bold text-emerald-900 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-700" /> Assigned Rescue Unit
                    </h5>

                    {selectedCase.assignedRescuerName ? (
                      <div>
                        <p className="font-extrabold text-slate-900 text-sm">{selectedCase.assignedRescuerName}</p>
                        {selectedCase.assignedRescuerPhone && (
                          <a
                            href={`tel:${selectedCase.assignedRescuerPhone}`}
                            className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold shadow transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" /> Call Rescuer: {selectedCase.assignedRescuerPhone}
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-600 text-xs italic">
                        ⚡ Alert broadcasted to nearby verified rescuers. Awaiting unit acceptance...
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* AI Assessment Card */}
              {selectedCase.aiAssessment && (
                <div className="bg-slate-900 text-white rounded-2xl p-4 border border-emerald-800 shadow-sm space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-xs text-emerald-300 flex items-center gap-1.5 font-heading">
                      <Sparkles className="w-4 h-4 text-amber-300" /> AI Vision Triaging Data
                    </span>
                    {selectedCase.aiAssessment.confidenceScore && (
                      <span className="font-mono text-[10px] text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                        {(selectedCase.aiAssessment.confidenceScore * 100).toFixed(0)}% Model Confidence
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                    <p>Species: <strong className="text-white">{selectedCase.aiAssessment.probableCategory}</strong></p>
                    <p>Urgency: <strong className="text-amber-300">{selectedCase.aiAssessment.urgencyLevel}</strong></p>
                  </div>
                  <p className="text-[10px] text-slate-400 italic pt-1 border-t border-slate-800">
                    {selectedCase.aiAssessment.disclaimer}
                  </p>
                </div>
              )}

              {/* Case Activity History Log */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" /> Incident Activity Audit Log
                </h4>

                <div className="space-y-2">
                  {selectedCase.timeline?.map((log, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22, delay: index * 0.04, ease: EASE_SMOOTH }}
                      className="flex gap-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200"
                    >
                      <span className="font-bold text-emerald-800 shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{log.status}</p>
                        <p className="text-slate-600 text-[11px] mt-0.5">{log.note}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

            </motion.div>
          ) : (
            <motion.div
              key="no-case-selected"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200"
            >
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-bold text-slate-700">No Case Selected</p>
              <p className="text-xs mt-1">Select a report from the list on the left or search by tracking code above.</p>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
