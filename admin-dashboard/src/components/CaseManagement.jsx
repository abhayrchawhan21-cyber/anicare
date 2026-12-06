import React, { useState } from 'react';
import { 
  FolderKanban, 
  FileText, 
  UserCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Send,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function CaseManagement({ cases, rescuers, onUpdateStatus, onAssignRescuer }) {
  const [selectedCase, setSelectedCase] = useState(null);
  const [customNote, setCustomNote] = useState('');

  const activeRescuers = rescuers.filter(r => r.status === 'Approved');

  const handleAssignSubmit = (caseId, rescuerId) => {
    const targetRescuer = rescuers.find(r => r.id === rescuerId);
    if (targetRescuer) {
      onAssignRescuer(caseId, targetRescuer);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold font-heading text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-emerald-600" />
            <span>Master Case Dispatch & Workflow Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Override dispatch assignments, monitor active emergency rescue steps, and execute administrative resolutions.
          </p>
        </div>
      </div>

      {/* Main Table View */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        {cases.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-extrabold text-slate-800 text-base">No emergency reports in database yet.</p>
            <p className="text-slate-500 max-w-sm mx-auto">
              Real citizen emergency reports submitted will appear here for administrative dispatch.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Tracking Code</th>
                  <th className="p-3.5">Species</th>
                  <th className="p-3.5">Urgency</th>
                  <th className="p-3.5">Current Status</th>
                  <th className="p-3.5">Assigned Rescuer</th>
                  <th className="p-3.5">Workflow Actions</th>
                  <th className="p-3.5 rounded-r-xl">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-emerald-800">#{c.trackingCode || c.id}</td>
                    <td className="p-3.5 font-bold text-slate-900">{c.animalType}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                        c.urgency === 'High' ? 'bg-red-100 text-red-800' : c.urgency === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {c.urgency}
                      </span>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-800">{c.status}</td>
                    
                    {/* Assigned Rescuer Dropdown */}
                    <td className="p-3.5">
                      <select
                        value={c.assignedRescuerId || ''}
                        onChange={(e) => handleAssignSubmit(c.id || c.trackingCode, e.target.value)}
                        className="p-1.5 border border-slate-200 rounded-lg bg-white font-medium text-xs outline-none max-w-[180px]"
                      >
                        <option value="">Select Rescuer...</option>
                        {activeRescuers.map(r => (
                          <option key={r.id} value={r.id}>{r.name} ({r.organization})</option>
                        ))}
                      </select>
                    </td>

                    {/* Status Step Quick Buttons */}
                    <td className="p-3.5">
                      <div className="flex gap-1.5 flex-wrap">
                        {c.status !== 'Rescue in Progress' && (
                          <button
                            onClick={() => onUpdateStatus(c.id || c.trackingCode, 'Rescue in Progress', 'Dispatched en route by Admin')}
                            className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] font-bold"
                          >
                            En Route
                          </button>
                        )}
                        {c.status !== 'Case Resolved' && (
                          <button
                            onClick={() => onUpdateStatus(c.id || c.trackingCode, 'Case Resolved', 'Case marked resolved by Admin Control Center')}
                            className="px-2 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-[10px] font-bold"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="p-3.5">
                      <button
                        onClick={() => setSelectedCase(c)}
                        className="text-emerald-800 font-bold hover:underline"
                      >
                        Inspect →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Case Details Drawer Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base font-heading">
                Case Details & Audit Log (#{selectedCase.trackingCode})
              </h3>
              <button onClick={() => setSelectedCase(null)} className="text-slate-400 font-bold hover:text-slate-700">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <p>Species: <strong className="text-slate-900">{selectedCase.animalType}</strong></p>
                <p>Urgency: <strong className="text-slate-900">{selectedCase.urgency}</strong></p>
                <p>Status: <strong className="text-emerald-800">{selectedCase.status}</strong></p>
                <p>Address: <span className="text-slate-600">{selectedCase.address}</span></p>
              </div>

              <div className="space-y-2">
                <p>Reporter: <strong>{selectedCase.privacyConsent !== false ? selectedCase.reporterName : 'Anonymous (Privacy Protected)'}</strong></p>
                {selectedCase.reporterPhone && selectedCase.privacyConsent !== false && (
                  <p>Phone: <strong>{selectedCase.reporterPhone}</strong></p>
                )}
                <p>Assigned Rescuer: <strong>{selectedCase.assignedRescuerName || 'Unassigned'}</strong></p>
              </div>
            </div>

            {/* Custom note status update form */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <label className="block font-bold text-slate-800">Add Admin Log Note & Status Update:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Verified with NGO dispatch unit via telephone call."
                  className="flex-1 p-2 border rounded-xl bg-white"
                />
                <button
                  onClick={() => {
                    if (!customNote) return;
                    onUpdateStatus(selectedCase.id || selectedCase.trackingCode, selectedCase.status, customNote);
                    setCustomNote('');
                    setSelectedCase(null);
                  }}
                  className="px-3.5 py-2 bg-emerald-800 text-white font-bold rounded-xl"
                >
                  Log Note
                </button>
              </div>
            </div>

            <button onClick={() => setSelectedCase(null)} className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs">
              Close Inspection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
