import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { submitAdoptionEnquiry, markAsAdopted } from '../../services/adoptionService';
import { EASE_SMOOTH, SuccessCheckmark } from '../Motion/MotionPrimitives';
import confetti from 'canvas-confetti';
import { 
  X, 
  MapPin, 
  Navigation, 
  ShieldCheck, 
  Heart, 
  HeartHandshake, 
  Phone, 
  Mail, 
  User, 
  Calendar, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ChevronRight, 
  ArrowLeft,
  Share2,
  Check,
  Building
} from 'lucide-react';

export default function AnimalDetailsModal({ 
  animal, 
  isOpen, 
  onClose, 
  userDistanceKm, 
  onEnquirySubmitted 
}) {
  const { user, isAuthenticated } = useAuth();

  // Gallery state
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Enquiry Form State
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [applicantName, setApplicantName] = useState(user?.displayName || '');
  const [applicantPhone, setApplicantPhone] = useState(user?.phone || '');
  const [applicantEmail, setApplicantEmail] = useState(user?.email || '');
  const [applicantLocation, setApplicantLocation] = useState('');
  const [message, setMessage] = useState('');

  // Submission Status
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const photos = animal
    ? (Array.isArray(animal.imageUrls) && animal.imageUrls.length > 0
      ? animal.imageUrls
      : (animal.photoUrl ? [animal.photoUrl] : []))
    : [];

  const isOwner = Boolean(animal && user && (user.uid === animal.ownerId || user.email === animal.ownerEmail));
  const isAdopted = animal?.adoptionStatus === 'Adopted';

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleConfirmAdoption = async () => {
    if (!animal) return;
    if (window.confirm(`Confirm adoption for ${animal.animalName}? This will record them as happily adopted, update statistics, and remove them from the active adopt list.`)) {
      try {
        await markAsAdopted(animal.id || animal.listingId, user?.displayName || 'Caregiver');
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {}
        alert(`🎉 Congratulations! ${animal.animalName} has been officially adopted and removed from the active adoption list.`);
        onClose();
      } catch (err) {
        alert("Failed to confirm adoption: " + err.message);
      }
    }
  };

  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    if (!animal) return;
    setErrorMsg('');

    if (!applicantName.trim()) {
      setErrorMsg('Please provide your name.');
      return;
    }
    if (!applicantPhone.trim() && !applicantEmail.trim()) {
      setErrorMsg('Please provide a phone number or email so the caregiver can reach you.');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please tell the caregiver why you wish to adopt this animal.');
      return;
    }

    setSubmitting(true);
    try {
      const enquiry = await submitAdoptionEnquiry({
        listingId: animal.id || animal.listingId,
        animalName: animal.animalName,
        ownerId: animal.ownerId,
        applicantId: user?.uid || 'guest-adopter',
        applicantName: applicantName.trim(),
        applicantPhone: applicantPhone.trim(),
        applicantEmail: applicantEmail.trim(),
        applicantLocation: applicantLocation.trim() || 'Local Citizen',
        message: message.trim()
      });

      setSuccessMsg(`Thank you! Your adoption application for ${animal.animalName} has been submitted to the caregiver.`);
      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (err) {}

      if (onEnquirySubmitted) onEnquirySubmitted(enquiry);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit adoption enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && animal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.28, ease: EASE_SMOOTH }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-6 text-slate-800"
          >
        
        {/* Top Floating Controls */}
        <div className="absolute top-4 left-4 z-20 flex gap-2">
          {showEnquiryForm && (
            <button
              onClick={() => { setShowEnquiryForm(false); setErrorMsg(''); }}
              className="p-2 rounded-full bg-white/90 hover:bg-white text-slate-700 shadow-md transition-all flex items-center gap-1 text-xs font-bold px-3"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Profile
            </button>
          )}
        </div>

        <div className="absolute top-4 right-4 z-20 flex gap-2">
          <button
            onClick={handleShare}
            className="p-2.5 rounded-full bg-white/90 hover:bg-white text-slate-700 shadow-md transition-all"
            title="Share profile"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/90 hover:bg-white text-slate-700 shadow-md transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* --- VIEW 1: ENQUIRY APPLICATION FORM --- */}
        {showEnquiryForm ? (
          <div className="p-6 md:p-8 space-y-6 max-h-[85vh] overflow-y-auto">
            <div className="pt-6 border-b border-slate-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                Adoption Application
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 font-heading mt-1">
                Express Interest in {animal.animalName}
              </h3>
              <p className="text-xs text-slate-500">
                Send an official enquiry to caregiver <strong>{animal.ownerName || animal.responsibleEntity}</strong>.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                className="py-6 text-center space-y-4"
              >
                <div className="flex justify-center">
                  <SuccessCheckmark size={60} />
                </div>
                <h4 className="font-extrabold text-slate-900 text-base">Enquiry Sent Successfully!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {successMsg}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow"
                  >
                    Done & Close
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmitEnquiry} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Your Full Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Contact Phone *</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        value={applicantEmail}
                        onChange={(e) => setApplicantEmail(e.target.value)}
                        placeholder="adopter@example.com"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Your Location / Residence Area</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={applicantLocation}
                      onChange={(e) => setApplicantLocation(e.target.value)}
                      placeholder="e.g. Vasant Kunj, New Delhi"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Why do you wish to adopt {animal.animalName}? *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell the caregiver about your household, family, prior pet experience, and how you will provide a loving home..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                  />
                </div>

                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-[11px] text-emerald-900 leading-snug">
                  🐾 <strong>Caregiver Notice:</strong> Submitting an enquiry does not guarantee adoption. The caregiver will review your application, discuss animal care needs, and schedule an introductory visit.
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEnquiryForm(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Application...</span>
                      </>
                    ) : (
                      <>
                        <HeartHandshake className="w-4 h-4" />
                        <span>Submit Adoption Enquiry</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* --- VIEW 2: COMPLETE ANIMAL PROFILE --- */
          <div className="max-h-[85vh] overflow-y-auto">
            
            {/* Main Photo & Gallery */}
            <div className="relative bg-slate-900 h-64 sm:h-80 w-full overflow-hidden flex items-center justify-center">
              {photos.length > 0 ? (
                <img
                  src={photos[activePhotoIndex] || photos[0]}
                  alt={animal.animalName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Heart className="w-10 h-10 text-slate-600" />
                  <span>No Photograph Available</span>
                </div>
              )}

              {/* Status Badge Over Photo */}
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-md ${
                  isAdopted ? 'bg-blue-600' : 'bg-emerald-700'
                }`}>
                  {animal.adoptionStatus || 'Available'}
                </span>

                {animal.vaccinationStatus === 'Vaccinated' && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-emerald-800 shadow-md flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Vaccinated
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail selector if multiple images */}
            {photos.length > 1 && (
              <div className="flex gap-2 p-3 bg-slate-100 overflow-x-auto border-b border-slate-200">
                {photos.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-transform ${
                      activePhotoIndex === idx ? 'border-emerald-600 scale-105' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={url} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Profile Content */}
            <div className="p-6 md:p-8 space-y-6">
              
              {/* Header Title & Tags */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
                      {animal.animalName}
                    </h3>
                    {/* DEMAND PRICE BADGE */}
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-900 bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 shadow-xs">
                      🏷️ {animal.demandPrice || 'Negligible (₹0 - Free)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                    <span className="font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                      {animal.animalCategory}
                    </span>
                    <span>•</span>
                    <span className="font-medium text-slate-700">{animal.ageGroup}</span>
                    <span>•</span>
                    <span className="font-medium text-slate-700">{animal.gender || 'Unknown gender'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-2xl border border-slate-200 self-start sm:self-auto">
                  <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                  <span>{animal.enquiriesCount || 0} interested</span>
                </div>
              </div>

              {/* DEMAND PRICE HIGHLIGHT BANNER */}
              <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg shrink-0">
                    🏷️
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                      Adoption Demand Price / Fee
                    </span>
                    <span className="font-black text-base text-emerald-950">
                      {animal.demandPrice || 'Negligible (₹0 - Free Adoption)'}
                    </span>
                    <p className="text-[11px] text-emerald-700">AniCare promotes ethical, non-profit adoption with negligible or zero rehoming fees.</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-white text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200 shadow-2xs shrink-0 self-start sm:self-auto">
                  ✅ 100% Non-Profit
                </span>
              </div>

              {/* Location & Distance Bar */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700 min-w-0">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="truncate">{animal.location || 'Local Community Grid'}</span>
                </div>
                {typeof userDistanceKm === 'number' && (
                  <span className="font-mono text-emerald-800 font-bold bg-white px-2.5 py-1 rounded-xl shadow-xs border border-emerald-200 shrink-0">
                    📍 {userDistanceKm} km away
                  </span>
                )}
              </div>

              {/* Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Species</span>
                  <span className="font-bold text-slate-800">{animal.animalCategory}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Age Group</span>
                  <span className="font-bold text-slate-800">{animal.ageGroup}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Gender</span>
                  <span className="font-bold text-slate-800">{animal.gender || 'Unknown'}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Vaccination</span>
                  <span className="font-bold text-emerald-800">{animal.vaccinationStatus}</span>
                </div>
              </div>

              {/* Description */}
              {animal.description && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    About {animal.animalName}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {animal.description}
                  </p>
                </div>
              )}

              {/* Health Condition */}
              {animal.healthCondition && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Health & Medical History
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {animal.healthCondition}
                  </p>
                </div>
              )}

              {/* Adoption Requirements */}
              {animal.adoptionRequirements && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Adoption Requirements
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {animal.adoptionRequirements}
                  </p>
                </div>
              )}

              {/* DONOR / CAREGIVER DETAILS & CONTACT (PROMINENT DISPLAY) */}
              <div className="bg-slate-50 p-5 rounded-3xl border border-slate-200 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-emerald-800" />
                    <span className="font-extrabold text-slate-900 text-sm">Animal Donor & Caregiver Information</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Verified Donor
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Donor Name */}
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Donor / Caregiver Name
                    </span>
                    <p className="font-extrabold text-slate-900 text-sm">
                      {animal.donorName || animal.ownerName || 'Community Caregiver'}
                    </p>
                    {animal.responsibleEntity && (
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                        <Building className="w-3 h-3 text-slate-400" />
                        <span>{animal.responsibleEntity}</span>
                      </p>
                    )}
                  </div>

                  {/* Donor Phone Number */}
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Donor Contact Phone Number
                    </span>
                    {(animal.donorPhone || animal.contactPhone || animal.ownerPhone) ? (
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${animal.donorPhone || animal.contactPhone || animal.ownerPhone}`}
                          className="inline-flex items-center gap-1.5 font-black text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-xl border border-emerald-300 text-xs transition-colors shadow-2xs"
                          title="Call Donor Directly"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{animal.donorPhone || animal.contactPhone || animal.ownerPhone}</span>
                        </a>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Available on enquiry</span>
                    )}
                  </div>
                </div>

                {/* Donor Address */}
                <div className="pt-3 border-t border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Donor Physical Address & Handover Location
                  </span>
                  <div className="flex items-start gap-2 bg-white p-3 rounded-xl border border-slate-200/80">
                    <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-bold text-slate-800 text-xs">
                        {animal.donorAddress || animal.location || 'Bangalore, Karnataka'}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Prospective adopters can visit this location for meet-and-greet after connecting with the donor.
                      </p>
                    </div>
                  </div>
                </div>

                {animal.contactEmail && (
                  <div className="pt-1 text-slate-500 text-[11px] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>Email: <strong>{animal.contactEmail}</strong></span>
                  </div>
                )}
              </div>

              {/* Bottom Action CTA */}
              <div className="pt-2 space-y-2.5">
                {isAdopted ? (
                  <div className="w-full py-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs rounded-2xl text-center flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>🎉 This animal has found a forever home! (Adopted)</span>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowEnquiryForm(true)}
                      className="w-full py-3.5 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-98"
                    >
                      <HeartHandshake className="w-5 h-5" />
                      <span>I'm Interested in Adopting {animal.animalName}</span>
                    </button>

                    {/* CONFIRM ADOPTION BUTTON: Marks as adopted and removes from public list */}
                    <button
                      type="button"
                      onClick={handleConfirmAdoption}
                      className="w-full py-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-xs rounded-2xl shadow-xs flex items-center justify-center gap-2 transition-colors group"
                    >
                      <CheckCircle2 className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
                      <span>Confirm Adoption (Mark as Adopted & Remove from List)</span>
                    </button>
                  </>
                )}
              </div>

            </div>
          </div>
        )}

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

