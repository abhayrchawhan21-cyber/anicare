import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { CountUpNumber, EASE_SMOOTH } from '../Motion/MotionPrimitives';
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
} from '../../services/adoptionService';
import { 
  ShieldCheck, 
  CheckCircle2, 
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

  // Rejection Modal State
  const [rejectingListing, setRejectingListing] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Edit Listing Modal State
  const [editingListing, setEditingListing] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editHealth, setEditHealth] = useState('');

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

  // Real-time statistics from actual Firebase data
  const stats = useMemo(() => {
    return calculateAdoptionStats(listings, enquiries);
  }, [listings, enquiries]);

  // Pending listings
  const pendingListings = useMemo(() => {
    return listings.filter(l => l.approvalStatus === 'Pending Approval');
  }, [listings]);

  // Filtered all listings
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (statusFilter !== 'All' && item.adoptionStatus !== statusFilter && item.approvalStatus !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (item.animalName && item.animalName.toLowerCase().includes(q)) ||
               (item.listingId && item.listingId.toLowerCase().includes(q)) ||
               (item.location && item.location.toLowerCase().includes(q));
      }
      return true;
    });
  }, [listings, statusFilter, searchQuery]);

  const handleApprove = async (listingId) => {
    await approveAdoptionListing(listingId, user);
  };

  const handleOpenRejectModal = (listing) => {
    setRejectingListing(listing);
    setRejectionReason('Incomplete animal medical details or unverified contact information.');
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectingListing || !rejectionReason.trim()) return;
    await rejectAdoptionListing(rejectingListing.id || rejectingListing.listingId, rejectionReason.trim(), user);
    setRejectingListing(null);
    setRejectionReason('');
  };

  const handleMarkAdopted = async (listingId) => {
    await markAsAdopted(listingId, user?.displayName || 'Admin');
  };

  const handleDeleteListing = async (listingId) => {
    if (window.confirm("Are you sure you want to permanently delete this listing from the database?")) {
      await deleteAdoptionListing(listingId, user);
    }
  };

  const handleOpenEdit = (listing) => {
    setEditingListing(listing);
    setEditName(listing.animalName || '');
    setEditCategory(listing.animalCategory || 'Dog');
    setEditStatus(listing.adoptionStatus || 'Available');
    setEditHealth(listing.healthCondition || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingListing) return;
    await updateAdoptionListing(editingListing.id || editingListing.listingId, {
      animalName: editName.trim(),
      animalCategory: editCategory,
      adoptionStatus: editStatus,
      healthCondition: editHealth.trim()
    }, user?.displayName || 'Admin');
    setEditingListing(null);
  };

  const handleUpdateEnquiry = async (enquiryId, nextStatus) => {
    await updateEnquiryStatus(enquiryId, nextStatus, user?.displayName || 'Admin');
  };

  return (
    <div className="space-y-6">
      
      {/* 1. REAL-TIME ADOPTION OVERVIEW STATS (STRICTLY FROM FIREBASE RECORDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <motion.div
          whileHover={{ y: -3 }}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Available Pets</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              🐾
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-heading">
            <CountUpNumber value={stats.totalAvailable} duration={0.7} />
          </p>
          <span className="text-[10px] text-emerald-700 font-semibold">Active in public catalog</span>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending Review</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              ⏳
            </div>
          </div>
          <p className="text-2xl font-black text-amber-800 font-heading">
            <CountUpNumber value={stats.pendingApproval} duration={0.7} />
          </p>
          <span className="text-[10px] text-amber-700 font-semibold">Awaiting admin review</span>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Enquiries</span>
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
              📩
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-heading">
            <CountUpNumber value={stats.totalEnquiries} duration={0.7} />
          </p>
          <span className="text-[10px] text-teal-700 font-semibold">Citizen applications</span>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Animals Adopted</span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
              🏠
            </div>
          </div>
          <p className="text-2xl font-black text-blue-900 font-heading">
            <CountUpNumber value={stats.totalAdopted} duration={0.7} />
          </p>
          <span className="text-[10px] text-blue-700 font-semibold">Homes found to date</span>
        </motion.div>

      </div>

      {/* Category breakdown bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
          Category Breakdown:
        </span>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="px-2.5 py-1 bg-slate-100 rounded-xl text-slate-700 font-semibold">
            🐶 Dogs: <strong>{stats.categoryBreakdown.Dog || 0}</strong>
          </span>
          <span className="px-2.5 py-1 bg-slate-100 rounded-xl text-slate-700 font-semibold">
            🐱 Cats: <strong>{stats.categoryBreakdown.Cat || 0}</strong>
          </span>
          <span className="px-2.5 py-1 bg-slate-100 rounded-xl text-slate-700 font-semibold">
            🐮 Cows: <strong>{stats.categoryBreakdown.Cow || 0}</strong>
          </span>
          <span className="px-2.5 py-1 bg-slate-100 rounded-xl text-slate-700 font-semibold">
            🦜 Birds: <strong>{stats.categoryBreakdown.Bird || 0}</strong>
          </span>
          <span className="px-2.5 py-1 bg-slate-100 rounded-xl text-slate-700 font-semibold">
            🐰 Others: <strong>{stats.categoryBreakdown.Other || 0}</strong>
          </span>
        </div>
      </div>

      {/* 2. SUB-NAVIGATION TABS */}
      <div className="flex border-b border-slate-200 gap-3 text-xs font-bold overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('pending')}
          className={`relative pb-3 transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'pending'
              ? 'text-emerald-800'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Pending Approvals</span>
          {pendingListings.length > 0 && (
            <span className="px-1.5 py-0.2 bg-amber-400 text-slate-950 rounded-full text-[10px] font-black">
              {pendingListings.length}
            </span>
          )}
          {activeTab === 'pending' && (
            <motion.span
              layoutId="admin-adopt-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('all')}
          className={`relative pb-3 transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'all'
              ? 'text-emerald-800'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>All Adoption Listings ({listings.length})</span>
          {activeTab === 'all' && (
            <motion.span
              layoutId="admin-adopt-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('enquiries')}
          className={`relative pb-3 transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'enquiries'
              ? 'text-emerald-800'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Adoption Enquiries ({enquiries.length})</span>
          {activeTab === 'enquiries' && (
            <motion.span
              layoutId="admin-adopt-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`relative pb-3 transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'history'
              ? 'text-emerald-800'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Adoption History Log ({history.length})</span>
          {activeTab === 'history' && (
            <motion.span
              layoutId="admin-adopt-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>
      </div>

      {/* 3. TAB CONTENT */}

      {/* TAB A: PENDING APPROVALS */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm font-heading">
              Adoption Listings Awaiting Verification
            </h4>
            <span className="text-xs text-slate-500">
              Review photographs and caregiver declarations before public publication
            </span>
          </div>

          {pendingListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs space-y-2 border border-slate-200">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="font-bold text-slate-700">All Submissions Cleared</p>
              <p>There are no adoption listings waiting for administrative approval.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingListings.map((item) => {
                const photo = (Array.isArray(item.imageUrls) && item.imageUrls[0]) || item.photoUrl || '';
                return (
                  <div key={item.id || item.listingId} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        {photo ? (
                          <img src={photo} alt={item.animalName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">🐾</div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h5 className="font-extrabold text-slate-900 text-base font-heading truncate">
                            {item.animalName}
                          </h5>
                          <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                            #{item.listingId}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.animalCategory} • {item.ageGroup} • {item.gender || 'Unknown'}
                        </p>
                        <p className="text-[11px] text-emerald-800 font-semibold">
                          Caregiver: {item.ownerName} ({item.responsibleEntity || 'Citizen'})
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <p>Location: <strong>{item.location}</strong></p>
                      <p>Health: <strong>{item.healthCondition}</strong></p>
                      <p>Vaccination: <strong className="text-emerald-800">{item.vaccinationStatus}</strong></p>
                      {item.description && (
                        <p className="text-slate-500 line-clamp-2 italic pt-1 border-t border-slate-200/60">
                          "{item.description}"
                        </p>
                      )}
                    </div>

                    {/* Approve / Reject Controls */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleApprove(item.id || item.listingId)}
                        className="flex-1 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                      >
                        <Check className="w-4 h-4" /> Approve & Publish
                      </button>

                      <button
                        onClick={() => handleOpenRejectModal(item)}
                        className="py-2 px-4 bg-red-100 hover:bg-red-200 text-red-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB B: ALL LISTINGS */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search listings by animal name, code, or area..."
                className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-bold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl px-3 py-2 outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Adoption in Progress">In Progress</option>
                <option value="Adopted">Adopted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Master Table */}
          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
              No adoption listings match your search criteria.
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Listing Code</th>
                      <th className="p-3">Pet Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Approval</th>
                      <th className="p-3">Adoption Status</th>
                      <th className="p-3">Enquiries</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredListings.map((item) => (
                      <tr key={item.id || item.listingId} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-emerald-800">#{item.listingId}</td>
                        <td className="p-3 font-bold text-slate-900">{item.animalName}</td>
                        <td className="p-3">{item.animalCategory}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            item.approvalStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                            item.approvalStatus === 'Rejected' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {item.approvalStatus}
                          </span>
                        </td>
                        <td className="p-3 font-semibold">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            item.adoptionStatus === 'Adopted' ? 'bg-blue-100 text-blue-800' :
                            item.adoptionStatus === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {item.adoptionStatus}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-600">{item.enquiriesCount || 0}</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {item.adoptionStatus !== 'Adopted' && item.approvalStatus === 'Approved' && (
                              <button
                                onClick={() => handleMarkAdopted(item.id || item.listingId)}
                                className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[10px] font-bold"
                                title="Mark as adopted"
                              >
                                Adopted
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                              title="Edit listing"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteListing(item.id || item.listingId)}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg"
                              title="Delete listing"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB C: ADOPTION ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          <h4 className="font-bold text-slate-900 text-sm font-heading">
            All Prospective Adopter Applications
          </h4>

          {enquiries.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
              No adoption enquiries have been logged in the database yet.
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Application ID</th>
                      <th className="p-3">Pet Target</th>
                      <th className="p-3">Applicant Name</th>
                      <th className="p-3">Contact</th>
                      <th className="p-3">Location</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Update Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.map((enq) => (
                      <tr key={enq.id || enq.enquiryId} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-emerald-800">#{enq.enquiryId}</td>
                        <td className="p-3 font-bold text-slate-900">{enq.animalName}</td>
                        <td className="p-3 font-semibold">{enq.applicantName}</td>
                        <td className="p-3 text-[11px] font-mono">{enq.applicantPhone || enq.applicantEmail}</td>
                        <td className="p-3 text-slate-500">{enq.applicantLocation || 'Local Area'}</td>
                        <td className="p-3 font-bold">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase ${
                            enq.enquiryStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                            enq.enquiryStatus === 'Declined' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {enq.enquiryStatus || 'Pending'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'In Progress')}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded text-[10px] font-bold"
                            >
                              In Progress
                            </button>
                            <button
                              onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'Approved')}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'Declined')}
                              className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded text-[10px] font-bold"
                            >
                              Decline
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB D: ADOPTION HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <h4 className="font-bold text-slate-900 text-sm font-heading">
            Adoption Status Transition History Audit Trail
          </h4>

          {history.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center text-slate-500 text-xs border border-slate-200">
              No status changes recorded yet.
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Audit ID</th>
                      <th className="p-3">Listing ID</th>
                      <th className="p-3">Animal Name</th>
                      <th className="p-3">Previous Status</th>
                      <th className="p-3">New Status</th>
                      <th className="p-3">Updated By</th>
                      <th className="p-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((hist) => (
                      <tr key={hist.id || hist.historyId} className="hover:bg-slate-50">
                        <td className="p-3 font-mono text-[10px] text-slate-400">#{hist.historyId}</td>
                        <td className="p-3 font-mono font-bold text-emerald-800">#{hist.listingId}</td>
                        <td className="p-3 font-bold text-slate-900">{hist.animalName}</td>
                        <td className="p-3 text-slate-500">{hist.previousStatus}</td>
                        <td className="p-3 font-bold text-emerald-800">{hist.newStatus}</td>
                        <td className="p-3 font-medium">{hist.updatedBy}</td>
                        <td className="p-3 text-[11px] text-slate-400">
                          {new Date(hist.updatedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: REJECTION REASON PROMPT */}
      {rejectingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base font-heading">
              Reject Adoption Listing: {rejectingListing.animalName}
            </h3>
            <p className="text-xs text-slate-500">
              Please state the specific reason for rejecting this listing. The caregiver will be able to review this note.
            </p>

            <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Rejection Reason *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Unverified photo or missing vaccination card..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-red-600"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingListing(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT LISTING */}
      {editingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base font-heading">
              Edit Listing: {editingListing.animalName}
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Animal Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                >
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Cow">Cow</option>
                  <option value="Bird">Bird</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Adoption Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Adoption in Progress">Adoption in Progress</option>
                  <option value="Adopted">Adopted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Health Condition</label>
                <input
                  type="text"
                  value={editHealth}
                  onChange={(e) => setEditHealth(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingListing(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

