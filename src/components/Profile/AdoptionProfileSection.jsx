import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  subscribeToAdoptionListings, 
  subscribeToAdoptionEnquiries,
  updateAdoptionListing,
  updateEnquiryStatus,
  markAsAdopted,
  deleteAdoptionListing
} from '../../services/adoptionService';
import { 
  HeartHandshake, 
  Heart, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Mail, 
  Phone, 
  MapPin, 
  Trash2, 
  Edit, 
  AlertCircle,
  FileText,
  UserCheck
} from 'lucide-react';

export default function AdoptionProfileSection() {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('myListings'); // 'myListings' | 'enquiriesReceived' | 'myEnquiries' | 'adopted'

  const [allListings, setAllListings] = useState([]);
  const [allEnquiries, setAllEnquiries] = useState([]);

  useEffect(() => {
    const unsubListings = subscribeToAdoptionListings(setAllListings);
    const unsubEnquiries = subscribeToAdoptionEnquiries(setAllEnquiries);

    return () => {
      unsubListings && unsubListings();
      unsubEnquiries && unsubEnquiries();
    };
  }, []);

  if (!user) return null;

  // Filter user's own listings
  const myListings = allListings.filter(
    l => (l.ownerId && l.ownerId === user.uid) || 
         (l.ownerEmail && l.ownerEmail.toLowerCase() === user.email?.toLowerCase())
  );

  // Enquiries received on user's listings
  const myListingIds = new Set(myListings.map(l => l.id || l.listingId));
  const enquiriesReceived = allEnquiries.filter(
    e => (e.ownerId && e.ownerId === user.uid) || myListingIds.has(e.listingId)
  );

  // Enquiries submitted by user for other pets
  const myEnquiries = allEnquiries.filter(
    e => (e.applicantId && e.applicantId === user.uid) || 
         (e.applicantEmail && e.applicantEmail.toLowerCase() === user.email?.toLowerCase())
  );

  // Animals successfully adopted through user
  const successfullyAdopted = myListings.filter(l => l.adoptionStatus === 'Adopted');

  const handleMarkAdopted = async (listingId) => {
    if (window.confirm("Confirm that this animal has been placed in an adopted home? This will update adoption statistics.")) {
      await markAsAdopted(listingId, user.displayName || 'Owner');
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (window.confirm("Are you sure you want to delete or deactivate this adoption listing?")) {
      await deleteAdoptionListing(listingId, user);
    }
  };

  const handleUpdateEnquiry = async (enquiryId, nextStatus) => {
    await updateEnquiryStatus(enquiryId, nextStatus, user.displayName || 'Owner');
  };

  return (
    <div className="space-y-4 pt-3 border-t border-slate-100">
      
      {/* Section Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HeartHandshake className="w-4 h-4 text-emerald-700" />
          <h4 className="font-extrabold text-sm text-slate-900 font-heading">
            Animal Adoption Activity
          </h4>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveSubTab('myListings')}
          className={`px-3 py-1.5 rounded-xl transition-all shrink-0 ${
            activeSubTab === 'myListings'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          My Listed Animals ({myListings.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('enquiriesReceived')}
          className={`px-3 py-1.5 rounded-xl transition-all shrink-0 flex items-center gap-1 ${
            activeSubTab === 'enquiriesReceived'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <span>Enquiries Received</span>
          {enquiriesReceived.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] flex items-center justify-center font-black">
              {enquiriesReceived.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('myEnquiries')}
          className={`px-3 py-1.5 rounded-xl transition-all shrink-0 ${
            activeSubTab === 'myEnquiries'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Applications I Sent ({myEnquiries.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('adopted')}
          className={`px-3 py-1.5 rounded-xl transition-all shrink-0 ${
            activeSubTab === 'adopted'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Adopted ({successfullyAdopted.length})
        </button>
      </div>

      {/* SUB-TAB 1: MY LISTED ANIMALS */}
      {activeSubTab === 'myListings' && (
        <div className="space-y-3">
          {myListings.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-500 text-xs space-y-1 border border-slate-200">
              <p className="font-bold text-slate-700">No Adoption Listings Created</p>
              <p>You haven't listed any animals for adoption yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {myListings.map((item) => {
                const photo = (Array.isArray(item.imageUrls) && item.imageUrls[0]) || item.photoUrl || '';
                return (
                  <div key={item.id || item.listingId} className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-200 overflow-hidden shrink-0">
                        {photo ? (
                          <img src={photo} alt={item.animalName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">🐾</div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-extrabold text-slate-900">{item.animalName}</h5>
                          <span className={`px-2 py-0.2 rounded-full text-[9px] font-bold uppercase ${
                            item.approvalStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                            item.approvalStatus === 'Rejected' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {item.approvalStatus}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {item.animalCategory} • {item.ageGroup} • Status: <strong className="text-emerald-800">{item.adoptionStatus}</strong>
                        </p>
                        {item.rejectionReason && (
                          <p className="text-[10px] text-red-600 font-semibold mt-0.5">
                            Reason: {item.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      {item.adoptionStatus !== 'Adopted' && item.approvalStatus === 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleMarkAdopted(item.id || item.listingId)}
                          className="px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-[11px] shadow-xs"
                        >
                          Mark Adopted
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteListing(item.id || item.listingId)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                        title="Delete listing"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: ENQUIRIES RECEIVED */}
      {activeSubTab === 'enquiriesReceived' && (
        <div className="space-y-3">
          {enquiriesReceived.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-500 text-xs space-y-1 border border-slate-200">
              <p className="font-bold text-slate-700">No Adoption Enquiries Received</p>
              <p>When adopters express interest in your listed animals, their applications appear here.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {enquiriesReceived.map((enq) => (
                <div key={enq.id || enq.enquiryId} className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        For {enq.animalName}
                      </span>
                      <h5 className="font-extrabold text-slate-900 text-sm mt-1">{enq.applicantName}</h5>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {enq.enquiryStatus || 'Pending Review'}
                    </span>
                  </div>

                  <p className="text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100 italic">
                    "{enq.message}"
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 pt-1">
                    {enq.applicantPhone && (
                      <span className="flex items-center gap-1 font-bold">
                        <Phone className="w-3 h-3 text-emerald-700" /> {enq.applicantPhone}
                      </span>
                    )}
                    {enq.applicantEmail && (
                      <span className="flex items-center gap-1 font-medium">
                        <Mail className="w-3 h-3 text-emerald-700" /> {enq.applicantEmail}
                      </span>
                    )}
                    {enq.applicantLocation && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <MapPin className="w-3 h-3" /> {enq.applicantLocation}
                      </span>
                    )}
                  </div>

                  {/* Caregiver Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'In Progress')}
                      className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold rounded-lg text-[10px]"
                    >
                      Mark in Progress
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'Approved')}
                      className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-[10px]"
                    >
                      Approve Adoption
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateEnquiry(enq.id || enq.enquiryId, 'Declined')}
                      className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-lg text-[10px]"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: APPLICATIONS I SENT */}
      {activeSubTab === 'myEnquiries' && (
        <div className="space-y-3">
          {myEnquiries.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-500 text-xs space-y-1 border border-slate-200">
              <p className="font-bold text-slate-700">No Adoption Applications Sent</p>
              <p>Browse available pets in the Adopt tab to express interest in adopting.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myEnquiries.map((enq) => (
                <div key={enq.id || enq.enquiryId} className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-extrabold text-slate-900">{enq.animalName}</h5>
                    <p className="text-[11px] text-slate-500">
                      Application Date: {new Date(enq.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    enq.enquiryStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                    enq.enquiryStatus === 'Declined' ? 'bg-red-100 text-red-800' :
                    enq.enquiryStatus === 'In Progress' ? 'bg-amber-100 text-amber-900' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {enq.enquiryStatus || 'Under Review'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: ADOPTED ANIMALS */}
      {activeSubTab === 'adopted' && (
        <div className="space-y-3">
          {successfullyAdopted.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-500 text-xs space-y-1 border border-slate-200">
              <p className="font-bold text-slate-700">No Completed Adoptions Yet</p>
              <p>Animals from your listings that find forever homes will appear here.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {successfullyAdopted.map((item) => (
                <div key={item.id || item.listingId} className="bg-emerald-50/60 rounded-2xl p-3 border border-emerald-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <div>
                      <h5 className="font-extrabold text-emerald-950">{item.animalName}</h5>
                      <p className="text-[11px] text-emerald-800">{item.animalCategory} • Successfully Adopted</p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 font-bold">
                    Forever Home 🏠
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

