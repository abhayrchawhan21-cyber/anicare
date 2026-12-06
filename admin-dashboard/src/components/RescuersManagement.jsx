import React, { useState } from 'react';
import { 
  UserCheck, 
  Building, 
  Plus, 
  UserPlus, 
  CheckCircle2, 
  XCircle, 
  Phone, 
  Mail, 
  Award, 
  ShieldCheck,
  Building2,
  MapPin
} from 'lucide-react';

export default function RescuersManagement({ 
  rescuers, 
  onApproveRescuer, 
  onRejectRescuer, 
  onRegisterRescuer, 
  organizations, 
  onAddOrganization 
}) {
  const [activeTab, setActiveTab] = useState('rescuers'); // 'rescuers' | 'organizations'

  // Rescuer Modal State
  const [showRescuerModal, setShowRescuerModal] = useState(false);
  const [rescuerName, setRescuerName] = useState('');
  const [rescuerEmail, setRescuerEmail] = useState('');
  const [rescuerPhone, setRescuerPhone] = useState('');
  const [rescuerOrg, setRescuerOrg] = useState('');
  const [rescuerCert, setRescuerCert] = useState('');
  const [rescuerZone, setRescuerZone] = useState('');

  // Org Modal State
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgType, setNewOrgType] = useState('Animal NGO');
  const [newOrgContact, setNewOrgContact] = useState('');
  const [newOrgPhone, setNewOrgPhone] = useState('');
  const [newOrgAddress, setNewOrgAddress] = useState('');

  const handleRescuerSubmit = (e) => {
    e.preventDefault();
    if (!rescuerName || !rescuerPhone) return;
    onRegisterRescuer({
      name: rescuerName,
      email: rescuerEmail,
      phone: rescuerPhone,
      organization: rescuerOrg,
      verifiedCertificate: rescuerCert,
      operatingZone: rescuerZone
    });
    setRescuerName('');
    setRescuerEmail('');
    setRescuerPhone('');
    setRescuerOrg('');
    setRescuerCert('');
    setRescuerZone('');
    setShowRescuerModal(false);
  };

  const handleOrgSubmit = (e) => {
    e.preventDefault();
    if (!newOrgName || !newOrgPhone) return;
    onAddOrganization({
      name: newOrgName,
      type: newOrgType,
      contactPerson: newOrgContact,
      phone: newOrgPhone,
      address: newOrgAddress
    });
    setNewOrgName('');
    setNewOrgPhone('');
    setNewOrgContact('');
    setNewOrgAddress('');
    setShowOrgModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold font-heading text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-600" />
            <span>Rescuer Verification & NGO Registry</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage real rescuer applications, verify certifications, approve dispatches, and register veterinary partner hospitals.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowRescuerModal(true)}
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" /> Add Rescuer
          </button>
          <button
            onClick={() => setShowOrgModal(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add NGO / Hospital
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('rescuers')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'rescuers' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-500'
          }`}
        >
          <UserCheck className="w-4 h-4" /> Registered Rescuers ({rescuers.length})
        </button>
        <button
          onClick={() => setActiveTab('organizations')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'organizations' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-500'
          }`}
        >
          <Building className="w-4 h-4" /> Registered NGOs & Hospitals ({organizations.length})
        </button>
      </div>

      {/* TAB 1: RESCUERS */}
      {activeTab === 'rescuers' && (
        <div className="space-y-4">
          {rescuers.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200 space-y-3">
              <UserCheck className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-extrabold text-slate-800 text-base">No registered rescuers yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click "Add Rescuer" above to register authorized personnel in the database.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rescuers.map((rescuer) => (
                <div key={rescuer.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-slate-900 text-sm font-heading">{rescuer.name}</h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          rescuer.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : rescuer.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {rescuer.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">{rescuer.organization || 'Independent Volunteer'}</p>
                    </div>

                    <span className="font-mono text-[11px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                      #{rescuer.id}
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 space-y-1.5 pt-2 border-t border-slate-100">
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      Phone: <strong className="text-slate-900">{rescuer.phone}</strong>
                    </p>
                    {rescuer.email && (
                      <p className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{rescuer.email}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-1.5 text-slate-600">
                      <Award className="w-3.5 h-3.5 text-emerald-600" />
                      Cert: <strong className="font-mono text-emerald-800">{rescuer.verifiedCertificate || 'Pending'}</strong>
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      Service Zone: <strong>{rescuer.operatingZone || 'Metropolitan Grid'}</strong>
                    </p>
                  </div>

                  {/* Approve / Reject controls */}
                  <div className="pt-2 flex gap-2">
                    {rescuer.status !== 'Approved' && (
                      <button
                        onClick={() => onApproveRescuer(rescuer.id)}
                        className="flex-1 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve Registration
                      </button>
                    )}

                    {rescuer.status !== 'Rejected' && (
                      <button
                        onClick={() => onRejectRescuer(rescuer.id)}
                        className="py-2 px-4 bg-red-100 hover:bg-red-200 text-red-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ORGANIZATIONS */}
      {activeTab === 'organizations' && (
        <div className="space-y-4">
          {organizations.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200 space-y-3">
              <Building className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-extrabold text-slate-800 text-base">No registered organizations yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click "Add NGO / Hospital" above to add verified rescue partners to the database.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {organizations.map((org) => (
                <div key={org.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {org.type}
                    </span>
                    <span className="text-emerald-700 font-bold text-xs">✓ Verified Partner</span>
                  </div>

                  <h4 className="font-extrabold text-slate-900 text-base font-heading">{org.name}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{org.address}</p>

                  <div className="text-xs text-slate-700 space-y-1.5 pt-2 border-t border-slate-100">
                    <p>Contact: <strong>{org.contactPerson}</strong></p>
                    <p>Phone: <strong>{org.phone}</strong></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rescuer Modal */}
      {showRescuerModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-base font-heading">Register New Rescuer Application</h3>
            <form onSubmit={handleRescuerSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={rescuerName}
                  onChange={(e) => setRescuerName(e.target.value)}
                  placeholder="e.g. Dr. Priya Varma"
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={rescuerPhone}
                  onChange={(e) => setRescuerPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={rescuerEmail}
                  onChange={(e) => setRescuerEmail(e.target.value)}
                  placeholder="rescuer@paws.org"
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Organization / NGO</label>
                <input
                  type="text"
                  value={rescuerOrg}
                  onChange={(e) => setRescuerOrg(e.target.value)}
                  placeholder="Pawsitive Care NGO"
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Operating Zone</label>
                <input
                  type="text"
                  value={rescuerZone}
                  onChange={(e) => setRescuerZone(e.target.value)}
                  placeholder="South Sector 4"
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 bg-emerald-800 text-white font-bold rounded-xl shadow">
                  Submit & Approve Rescuer
                </button>
                <button type="button" onClick={() => setShowRescuerModal(false)} className="py-2.5 px-4 bg-slate-100 text-slate-700 font-bold rounded-xl">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Org Modal */}
      {showOrgModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-base font-heading">Register New NGO / Hospital</h3>
            <form onSubmit={handleOrgSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Organization Name *</label>
                <input
                  type="text"
                  required
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="Wildlife Preservation Trust"
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Type</label>
                <select value={newOrgType} onChange={(e) => setNewOrgType(e.target.value)} className="w-full p-2.5 border rounded-xl">
                  <option value="Animal NGO">Animal NGO</option>
                  <option value="Veterinary Hospital">Veterinary Hospital</option>
                  <option value="Wildlife Trust">Wildlife Trust</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Person</label>
                <input type="text" value={newOrgContact} onChange={(e) => setNewOrgContact(e.target.value)} placeholder="Dr. Rajesh Kumar" className="w-full p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                <input type="tel" required value={newOrgPhone} onChange={(e) => setNewOrgPhone(e.target.value)} placeholder="+91 11 2345 6789" className="w-full p-2.5 border rounded-xl" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 bg-slate-900 text-white font-bold rounded-xl shadow">
                  Save Partner Organization
                </button>
                <button type="button" onClick={() => setShowOrgModal(false)} className="py-2.5 px-4 bg-slate-100 text-slate-700 font-bold rounded-xl">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
