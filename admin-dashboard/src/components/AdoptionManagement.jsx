import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  subscribeToAdoptionListings, 
  subscribeToAdoptionEnquiries, 
  subscribeToAdoptionHistory,
  approveAdoptionListing,
  rejectAdoptionListing,
  markAsAdopted,
  deleteAdoptionListing,
  updateAdoptionListing,
  updateEnquiryStatus,
  calculateAdoptionStats
} from '../services/adoptionService';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  HeartHandshake, 
  FileText, 
  History, 
  Check, 
  X
} from 'lucide-react';

export default function AdoptionManagement() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [history, setHistory] = useState([]);

  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'all' | 'enquiries' | 'history'
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [rejectingListing, setRejectingListing] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const unsubListings = subscribeToAdoptionListings(setListings);
    const unsubEnquiries = subscribeToAdoptionEnquiries(setEnquiries);
    const unsubHistory = subscribeToAdoptionHistory(setHistory);

    return () => {
      unsubListings && unsubListings();
      unsubEnquiries && unsubEnquiries();
      unsubHistory && unsubHistory();
    };
  }, []);

  const stats = useMemo(() => calculateAdoptionStats(listings, enquiries), [listings, enquiries]);
  const pendingListings = useMemo(() => listings.filter(l => l.approvalStatus === 'Pending Approval'), [listings]);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (statusFilter !== 'All' && item.adoptionStatus !== statusFilter && item.approvalStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (item.animalName && item.animalName.toLowerCase().includes(q)) ||
               (item.listingId && item.listingId.toLowerCase().includes(q)) ||
               (item.location && item.location.toLowerCase().includes(q));
      }
      return true;
    });
  }, [listings, statusFilter, searchQuery]);

  const handleApprove = async (id) => await approveAdoptionListing(id, user);

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectingListing || !rejectionReason.trim()) return;
    await rejectAdoptionListing(rejectingListing.id || rejectingListing.listingId, rejectionReason.trim(), user);
    setRejectingListing(null);
  };

  const handleMarkAdopted = async (id) => await markAsAdopted(id, user?.displayName || 'Admin');
  const handleDeleteListing = async (id) => {
    if (window.confirm("Permanently delete this adoption listing?")) await deleteAdoptionListing(id);
  };
  const handleUpdateEnquiry = async (id, nextStatus) => await updateEnquiryStatus(id, nextStatus, user?.displayName || 'Admin');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Available Pets</span>
          <p className="text-2xl font-black text-slate-900">{stats.totalAvailable}</p>
          <span className="text-[10px] text-emerald-700 font-semibold">Active in public catalog</span>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Pending Review</span>
          <p className="text-2xl font-black text-amber-800">{stats.pendingApproval}</p>
          <span className="text-[10px] text-amber-700 font-semibold">Awaiting admin review</span>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Total Enquiries</span>
          <p className="text-2xl font-black text-slate-900">{stats.totalEnquiries}</p>
          <span className="text-[10px] text-teal-700 font-semibold">Citizen applications</span>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Animals Adopted</span>
          <p className="text-2xl font-black text-blue-900">{stats.totalAdopted}</p>
          <span className="text-[10px] text-blue-700 font-semibold">Homes found to date</span>
        </div>
      </div>

      <div className="flex border-b border-slate-200 gap-3 text-xs font-bold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'pending' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-500'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Pending Approvals ({pendingListings.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'all' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-500'
          }`}
        >
          <HeartHandshake className="w-4 h-4" /> All Listings ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab('enquiries')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'enquiries' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-500'
          }`}
        >
          <FileText className="w-4 h-4" /> Enquiries ({enquiries.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'history' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-500'
          }`}
        >
          <History className="w-4 h-4" /> Audit History ({history.length})
        </button>
      </div>

      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
              No pending adoption submissions.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingListings.map((item) => (
                <div key={item.id || item.listingId} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-start gap-3">
                    <img src={item.imageUrls?.[0] || item.photoUrl || ''} alt={item.animalName} className="w-20 h-20 rounded-2xl object-cover bg-slate-100" />
                    <div>
                      <h5 className="font-extrabold text-slate-900 text-base">{item.animalName}</h5>
                      <p className="text-xs text-slate-500">{item.animalCategory} • {item.ageGroup}</p>
                      <p className="text-[11px] text-emerald-800 font-semibold">By: {item.ownerName}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl">
                    <p>Location: <strong>{item.location}</strong></p>
                    <p>Vaccination: <strong>{item.vaccinationStatus}</strong></p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(item.id || item.listingId)} className="flex-1 py-2 bg-emerald-800 text-white font-bold text-xs rounded-xl shadow">
                      Approve
                    </button>
                    <button onClick={() => { setRejectingListing(item); setRejectionReason('Policy non-compliance'); }} className="py-2 px-4 bg-red-100 text-red-800 font-bold text-xs rounded-xl">
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'all' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-800 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Approval</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredListings.map((item) => (
                <tr key={item.id || item.listingId} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-emerald-800">#{item.listingId}</td>
                  <td className="p-3 font-bold">{item.animalName}</td>
                  <td className="p-3">{item.animalCategory}</td>
                  <td className="p-3">{item.approvalStatus}</td>
                  <td className="p-3">{item.adoptionStatus}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {item.adoptionStatus !== 'Adopted' && item.approvalStatus === 'Approved' && (
                        <button onClick={() => handleMarkAdopted(item.id || item.listingId)} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-[10px] font-bold">
                          Adopted
                        </button>
                      )}
                      <button onClick={() => handleDeleteListing(item.id || item.listingId)} className="p-1 text-red-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'enquiries' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Pet</th>
                <th className="p-3">Applicant</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((enq) => (
                <tr key={enq.id || enq.enquiryId} className="hover:bg-slate-50">
                  <td className="p-3 font-bold">{enq.animalName}</td>
                  <td className="p-3">{enq.applicantName}</td>
                  <td className="p-3 font-mono">{enq.applicantPhone || enq.applicantEmail}</td>
                  <td className="p-3">{enq.enquiryStatus || 'Pending'}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'Approved')} className="px-2 py-1 bg-emerald-50 text-emerald-800 rounded text-[10px] font-bold">
                      Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Listing</th>
                <th className="p-3">From</th>
                <th className="p-3">To</th>
                <th className="p-3">User</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((h) => (
                <tr key={h.id || h.historyId} className="hover:bg-slate-50">
                  <td className="p-3 font-bold">{h.animalName}</td>
                  <td className="p-3 text-slate-500">{h.previousStatus}</td>
                  <td className="p-3 font-bold text-emerald-800">{h.newStatus}</td>
                  <td className="p-3">{h.updatedBy}</td>
                  <td className="p-3 text-slate-400">{new Date(h.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h4 className="font-bold text-slate-900">Reject {rejectingListing.animalName}</h4>
            <form onSubmit={handleConfirmReject} className="space-y-3">
              <textarea rows={3} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setRejectingListing(null)} className="px-4 py-2 bg-slate-100 text-xs font-bold rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-red-600 text-white text-xs font-bold rounded-xl shadow">Confirm Reject</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

