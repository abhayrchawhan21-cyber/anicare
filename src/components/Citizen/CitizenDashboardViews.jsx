import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { subscribeToCases, normalizeCaseStatus, isCaseCompleted } from '../../services/dbService';
import { subscribeToAdoptionEnquiries, subscribeToAdoptionListings } from '../../services/adoptionService';
import HeroSection from './HeroSection';
import {
  CountUpNumber,
  StaggerContainer,
  StaggerItem,
  EASE_SMOOTH
} from '../Motion/MotionPrimitives';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Search,
  FileText,
  ArrowRight,
  PlusCircle,
  Trophy,
  Gift,
  Building2,
  HeartHandshake
} from 'lucide-react';

export function CitizenOverview({
  onOpenReportModal,
  onNavigate,
  onInspectCase
}) {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const unsubCases = subscribeToCases(setCases);
    const unsubEnq = subscribeToAdoptionEnquiries(setEnquiries);
    const unsubList = subscribeToAdoptionListings(setListings);
    return () => {
      unsubCases && unsubCases();
      unsubEnq && unsubEnq();
      unsubList && unsubList();
    };
  }, []);

  const myReports = useMemo(() => {
    if (!user) return cases;
    const filtered = cases.filter(
      (c) =>
        (c.reporterId && c.reporterId === user.uid) ||
        (c.reporterEmail && user.email && c.reporterEmail.toLowerCase() === user.email.toLowerCase()) ||
        (c.reporterName && user.displayName && c.reporterName.toLowerCase() === user.displayName.toLowerCase())
    );
    return filtered.length > 0 ? filtered : cases;
  }, [cases, user]);

  const myAdoptionRequests = useMemo(() => {
    if (!user) return enquiries;
    return enquiries.filter(
      (e) =>
        (e.applicantId && e.applicantId === user.uid) ||
        (e.applicantEmail && user.email && e.applicantEmail.toLowerCase() === user.email.toLowerCase())
    );
  }, [enquiries, user]);

  const totalReports = myReports.length;
  const activeRescues = myReports.filter((c) => !isCaseCompleted(c.status)).length;
  const completedRescues = myReports.filter((c) => isCaseCompleted(c.status)).length;
  const availableAdoptionsCount = listings.filter(
    (l) => l.approvalStatus === 'Approved' && l.adoptionStatus !== 'Adopted'
  ).length;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <HeroSection
        onOpenReportModal={onOpenReportModal}
        onTrackCase={() => onNavigate('tracker')}
        onViewAnalytics={() => onNavigate('my-reports')}
        onNavigateToAdopt={() => onNavigate('adopt')}
        onNavigateToDirectory={() => onNavigate('directory')}
      />

      {/* Dashboard KPI Widgets (Required by Section 4) */}
      <StaggerContainer immediate staggerDelay={0.06} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StaggerItem>
          <motion.div
            whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('my-reports')}
            className="bg-white rounded-3xl p-5 border border-[#E5E9EC] hover:border-[#07865F]/40 shadow-2xs hover:shadow-md transition-colors cursor-pointer space-y-2 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">Total Reports</span>
              <div className="w-9 h-9 rounded-xl bg-[#EFF3F7] text-[#10192D] flex items-center justify-center">
                <FileText className="w-4 h-4 text-[#07865F]" />
              </div>
            </div>
            <p className="text-3xl font-black font-heading text-[#10192D]">
              <CountUpNumber value={totalReports} duration={0.7} />
            </p>
            <p className="text-[11px] font-semibold text-[#07865F]">Logged emergency cases</p>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <motion.div
            whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('tracker')}
            className="bg-white rounded-3xl p-5 border border-[#E5E9EC] hover:border-amber-400 shadow-2xs hover:shadow-md transition-colors cursor-pointer space-y-2 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">Active Rescues</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-heading text-amber-600">
              <CountUpNumber value={activeRescues} duration={0.7} />
            </p>
            <p className="text-[11px] font-semibold text-[#667085]">In dispatch or vet care</p>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <motion.div
            whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('my-reports')}
            className="bg-white rounded-3xl p-5 border border-[#E5E9EC] hover:border-[#07865F]/40 shadow-2xs hover:shadow-md transition-colors cursor-pointer space-y-2 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">Completed Rescues</span>
              <div className="w-9 h-9 rounded-xl bg-[#CFF7E8] text-[#07865F] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-heading text-[#07865F]">
              <CountUpNumber value={completedRescues} duration={0.7} />
            </p>
            <p className="text-[11px] font-semibold text-[#006B63]">Safely stabilized</p>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <motion.div
            whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('enquiries')}
            className="bg-white rounded-3xl p-5 border border-[#E5E9EC] hover:border-[#006B63]/40 shadow-2xs hover:shadow-md transition-colors cursor-pointer space-y-2 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">Adoption Requests</span>
              <div className="w-9 h-9 rounded-xl bg-[#D8FAF3] text-[#006B63] flex items-center justify-center">
                <Heart className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-heading text-[#10192D]">
              <CountUpNumber value={myAdoptionRequests.length} duration={0.7} />
            </p>
            <p className="text-[11px] font-semibold text-[#006B63]">{availableAdoptionsCount} pets awaiting homes</p>
          </motion.div>
        </StaggerItem>
      </StaggerContainer>

      {/* Quick Navigation Pillars */}
      <StaggerContainer staggerDelay={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StaggerItem>
          <motion.button
            type="button"
            whileHover={{ y: -4, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={onOpenReportModal}
            className="w-full h-full text-left bg-white p-6 rounded-3xl border border-[#E5E9EC] hover:border-red-300 shadow-2xs hover:shadow-lg transition-colors group space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-[#10192D] text-base font-heading">Report Injured Animal</h3>
            <p className="text-xs text-[#667085] leading-relaxed">
              Auto-detect GPS location, upload photo, and alert nearby responders.
            </p>
            <span className="text-xs font-bold text-red-600 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Open Emergency Form <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </motion.button>
        </StaggerItem>

        <StaggerItem>
          <motion.button
            type="button"
            whileHover={{ y: -4, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('adopt')}
            className="w-full h-full text-left bg-white p-6 rounded-3xl border border-[#E5E9EC] hover:border-[#07865F] shadow-2xs hover:shadow-lg transition-colors group space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#CFF7E8] text-[#07865F] flex items-center justify-center group-hover:scale-110 transition-transform">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-[#10192D] text-base font-heading">Animal Adoption</h3>
            <p className="text-xs text-[#667085] leading-relaxed">
              Browse rescued pets across Bangalore or list an animal for adoption.
            </p>
            <span className="text-xs font-bold text-[#07865F] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Explore Adoption Center <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </motion.button>
        </StaggerItem>

        <StaggerItem>
          <motion.button
            type="button"
            whileHover={{ y: -4, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('directory')}
            className="w-full h-full text-left bg-white p-6 rounded-3xl border border-[#E5E9EC] hover:border-[#006B63] shadow-2xs hover:shadow-lg transition-colors group space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#D8FAF3] text-[#006B63] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-[#10192D] text-base font-heading">Hospitals & Rescues</h3>
            <p className="text-xs text-[#667085] leading-relaxed">
              Find 24×7 Govt Veterinary Hospitals, Clinics, Rescue Centers & Trusts.
            </p>
            <span className="text-xs font-bold text-[#006B63] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Open Mission Center <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </motion.button>
        </StaggerItem>

        <StaggerItem>
          <motion.button
            type="button"
            whileHover={{ y: -4, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('tracker')}
            className="w-full h-full text-left bg-white p-6 rounded-3xl border border-[#E5E9EC] hover:border-[#07865F] shadow-2xs hover:shadow-lg transition-colors group space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#EFF3F7] text-[#10192D] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Search className="w-6 h-6 text-[#07865F]" />
            </div>
            <h3 className="font-extrabold text-[#10192D] text-base font-heading">Track Rescue Status</h3>
            <p className="text-xs text-[#667085] leading-relaxed">
              Follow step-by-step updates from dispatch to veterinary completion.
            </p>
            <span className="text-xs font-bold text-[#07865F] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Track Incident Progress <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </motion.button>
        </StaggerItem>
      </StaggerContainer>

      {/* Community Feature Banners: Leaderboard & XP Rewards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => onNavigate('leaderboard')}
          className="bg-gradient-to-r from-[#10192D] via-[#006B63] to-[#07865F] rounded-3xl p-5 border border-[#07865F]/40 shadow-md text-white flex flex-col justify-between gap-4 cursor-pointer hover:shadow-xl transition-all group"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-[#10192D] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="bg-amber-400 text-[#10192D] font-black text-[9px] px-2 py-0.5 rounded uppercase">
                Rankings
              </span>
              <h3 className="text-lg font-black font-heading mt-1">Rescue Leaderboard</h3>
              <p className="text-xs text-[#D8FAF3] mt-0.5 leading-relaxed">
                See who's leading animal rescue across Bangalore by XP, Trust, and Rescues.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs font-bold text-amber-300">
            <span>View Top Champions</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('profile')}
          className="bg-gradient-to-r from-[#006B63] via-[#07865F] to-[#10192D] rounded-3xl p-5 border border-amber-400/40 shadow-md text-white flex flex-col justify-between gap-4 cursor-pointer hover:shadow-xl transition-all group"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 text-[#10192D] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform shrink-0">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <span className="bg-[#CFF7E8] text-[#10192D] font-black text-[9px] px-2 py-0.5 rounded uppercase">
                XP Rewards
              </span>
              <h3 className="text-lg font-black font-heading mt-1">My Profile & Rewards Store</h3>
              <p className="text-xs text-[#D8FAF3] mt-0.5 leading-relaxed">
                Redeem First-Aid Handbook (25 XP), Safety Collars (50 XP), or Rescuer Bag (100 XP)!
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs font-bold text-[#CFF7E8]">
            <span>Open Profile & Redeem Rewards</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Recent Reports Preview */}
      {myReports.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-[#10192D] font-heading">Recent Emergency Reports</h3>
              <p className="text-xs text-[#667085]">Click any case to inspect live rescue progress</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('my-reports')}
              className="text-xs font-bold text-[#07865F] hover:underline flex items-center gap-1"
            >
              View All Reports <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myReports.slice(0, 3).map((item) => {
              const status = normalizeCaseStatus(item.status);
              return (
                <div
                  key={item.id || item.trackingCode}
                  onClick={() => onInspectCase && onInspectCase(item.trackingCode)}
                  className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#E5E9EC] hover:border-[#07865F] transition-all cursor-pointer space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#006B63] bg-[#D8FAF3] px-2 py-0.5 rounded-md">
                      #{item.trackingCode}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      item.urgency === 'High'
                        ? 'bg-red-100 text-red-700'
                        : item.urgency === 'Medium'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#CFF7E8] text-[#006B63]'
                    }`}>
                      {item.urgency}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm text-[#10192D]">
                    {item.animalType} ({item.animalSubcategory || 'Street'})
                  </h4>
                  <p className="text-xs text-[#667085] line-clamp-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#07865F] shrink-0" />
                    <span className="truncate">{item.address}</span>
                  </p>
                  <div className="pt-2 border-t border-[#E5E9EC] flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#07865F]">{status}</span>
                    <span className="text-[#667085] font-semibold">Track →</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function CitizenMyReports({ onOpenReportModal, onInspectCase }) {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsub = subscribeToCases(setCases);
    return () => unsub && unsub();
  }, []);

  const filteredReports = useMemo(() => {
    return cases.filter((c) => {
      const norm = normalizeCaseStatus(c.status);
      if (statusFilter === 'Active' && isCaseCompleted(norm)) return false;
      if (statusFilter === 'Completed' && !isCaseCompleted(norm)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (c.trackingCode && c.trackingCode.toLowerCase().includes(q)) ||
          (c.animalType && c.animalType.toLowerCase().includes(q)) ||
          (c.address && c.address.toLowerCase().includes(q)) ||
          (c.injuryDescription && c.injuryDescription.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [cases, statusFilter, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-[#10192D]">
            My Submitted Reports & Area Cases
          </h2>
          <p className="text-xs text-[#667085] mt-1">
            Monitor emergency alerts reported by {user?.displayName || 'you'} and across the active Bangalore grid.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenReportModal}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#07865F] to-[#006B63] text-white font-bold text-xs shadow-md flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Emergency Report</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-3.5 border border-[#E5E9EC] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by tracking ID, animal species, or Bangalore area..."
            className="w-full pl-10 pr-4 py-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl text-xs focus:border-[#07865F] outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold self-end sm:self-auto bg-[#EFF3F7] p-1 rounded-xl">
          {['All', 'Active', 'Completed'].map((tab) => {
            const isSelected = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`relative px-3.5 py-1.5 rounded-lg transition-colors ${
                  isSelected
                    ? 'text-white'
                    : 'text-[#667085] hover:text-[#10192D]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="citizen-report-filter-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 bg-[#07865F] rounded-lg shadow-2xs"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reports Grid */}
      {filteredReports.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-12 text-center border border-[#E5E9EC] space-y-3"
        >
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-[#10192D]">No Reports Found</h3>
          <p className="text-xs text-[#667085]">Try clearing your filters or submit a new emergency report.</p>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredReports.map((report, idx) => {
              const normStatus = normalizeCaseStatus(report.status);
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2), ease: EASE_SMOOTH }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  key={report.id || report.trackingCode}
                  className="bg-white rounded-3xl p-5 border border-[#E5E9EC] hover:border-[#07865F]/50 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between space-y-4"
                >
                <div className="flex gap-4">
                  {report.photoUrl ? (
                    <img
                      src={report.photoUrl}
                      alt={report.animalType}
                      className="w-20 h-20 rounded-2xl object-cover border border-[#E5E9EC] shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-[#EFF3F7] flex items-center justify-center text-2xl shrink-0">
                      🐾
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#006B63] bg-[#D8FAF3] px-2 py-0.5 rounded-md">
                        #{report.trackingCode}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        report.urgency === 'High'
                          ? 'bg-red-100 text-red-700'
                          : report.urgency === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#CFF7E8] text-[#006B63]'
                      }`}>
                        {report.urgency} Urgency
                      </span>
                    </div>

                    <h4 className="font-extrabold text-[#10192D] text-base font-heading truncate">
                      {report.animalType} • {report.animalSubcategory || 'Street Animal'}
                    </h4>
                    <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">
                      {report.injuryDescription}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5E9EC] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[11px] text-[#667085] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#07865F]" /> {report.address}
                    </span>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#EFF3F7] text-[#10192D] text-[10px] font-bold">
                      Status: <strong className="text-[#07865F]">{normStatus}</strong>
                    </span>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => onInspectCase && onInspectCase(report.trackingCode)}
                    className="px-3.5 py-2 rounded-xl bg-[#07865F] hover:bg-[#006B63] text-white font-bold text-xs transition-colors"
                  >
                    Track Timeline →
                  </motion.button>
                </div>
              </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
