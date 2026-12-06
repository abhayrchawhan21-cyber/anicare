import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CountUpNumber, AnimatedProgressBar, EASE_SMOOTH } from '../Motion/MotionPrimitives';
import {
  subscribeToCases,
  acceptCase,
  rejectCase,
  updateCaseStatus,
  addMedicalUpdate,
  calculateDistanceKm,
  RESCUE_STATUS_STEPS,
  normalizeCaseStatus,
  isCaseCompleted
} from '../../services/dbService';
import IncidentMap from '../Map/IncidentMap';
import DashboardShell from '../Navigation/DashboardShell';
import Leaderboard from '../Leaderboard/Leaderboard';
import UserProfileView from '../Profile/UserProfileView';
import {
  ShieldCheck,
  AlertCircle,
  MapPin,
  Phone,
  Navigation,
  Clock,
  CheckCircle2,
  Filter,
  User,
  Sparkles,
  Lock,
  Compass,
  RefreshCw,
  Award,
  Truck,
  Stethoscope,
  History,
  LayoutDashboard,
  ClipboardList,
  Trophy,
  XCircle,
  Activity
} from 'lucide-react';

const AMBULANCE_STATUSES = [
  { id: 'Available', label: 'Available / Standby', dot: 'bg-[#07865F]', badge: 'bg-[#CFF7E8] text-[#006B63]' },
  { id: 'En Route', label: 'Dispatched / En Route', dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-900' },
  { id: 'Medical Care', label: 'At Scene / Veterinary Care', dot: 'bg-sky-500', badge: 'bg-sky-100 text-sky-900' },
  { id: 'Off Duty', label: 'Off Duty / Maintenance', dot: 'bg-slate-400', badge: 'bg-[#EFF3F7] text-[#667085]' }
];

export default function RescuerDashboard() {
  const { user, toggleRescuerApprovalState } = useAuth();
  const { toast, confirm } = useToast();

  const [activeNav, setActiveNav] = useState('dispatch'); // 'dispatch' | 'requests' | 'active' | 'history' | 'ambulance' | 'leaderboard' | 'profile'
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);

  // Rescuer Live Device Location State (defaults to Central Bangalore grid if browser denies)
  const [rescuerPos, setRescuerPos] = useState({ lat: 12.9716, lng: 77.5946 });
  const [rescuerGpsStatus, setRescuerGpsStatus] = useState('pending');

  // Ambulance availability state
  const [ambulanceStatus, setAmbulanceStatus] = useState(() => {
    return localStorage.getItem('anicare_ambulance_status') || 'Available';
  });
  const [ambulanceUnit, setAmbulanceUnit] = useState('BLR-AMB-04 (Trauma ICU Van)');

  // Filter States
  const [filterUrgency, setFilterUrgency] = useState('All');
  const [filterAnimal, setFilterAnimal] = useState('All');
  const [filterStatus, setFilterStatus] = useState('Active');
  const [filterMaxDistanceKm, setFilterMaxDistanceKm] = useState('All');

  // Action states
  const [isProcessing, setIsProcessing] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [statusNoteInput, setStatusNoteInput] = useState('');

  // Medical Condition Update state
  const [medicalConditionInput, setMedicalConditionInput] = useState('Stable — Under Observation');
  const [medicalNoteInput, setMedicalNoteInput] = useState('');

  // Watch Rescuer Device GPS
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setRescuerPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setRescuerGpsStatus('active');
        },
        () => {
          setRescuerGpsStatus('fallback');
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToCases((updatedCases) => {
      setCases(updatedCases);
      setSelectedCase((prev) => {
        if (!prev && updatedCases.length > 0) return updatedCases[0];
        if (prev) {
          const refreshed = updatedCases.find((c) => c.id === prev.id || c.trackingCode === prev.trackingCode);
          return refreshed || prev;
        }
        return null;
      });
    });
    return () => unsubscribe && unsubscribe();
  }, []);

  const isRescuerApproved = user?.rescuerStatus === 'Approved';

  // Categorize cases
  const availableRequests = useMemo(() => {
    return cases
      .filter((c) => {
        const norm = normalizeCaseStatus(c.status);
        const rejectedByMe = Array.isArray(c.rejectedByRescuers) && c.rejectedByRescuers.includes(user?.uid);
        return !c.assignedRescuerId && norm === 'Request Received' && !rejectedByMe;
      })
      .map((c) => ({
        ...c,
        distanceKm: calculateDistanceKm(rescuerPos.lat, rescuerPos.lng, c.latitude, c.longitude)
      }))
      .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  }, [cases, rescuerPos, user?.uid]);

  const myActiveRescues = useMemo(() => {
    return cases.filter(
      (c) => c.assignedRescuerId === user?.uid && !isCaseCompleted(c.status)
    );
  }, [cases, user?.uid]);

  const completedHistory = useMemo(() => {
    return cases.filter((c) => isCaseCompleted(c.status));
  }, [cases]);

  // Filtered cases for overview & map
  const filteredCases = useMemo(() => {
    return cases.filter((incident) => {
      if (filterUrgency !== 'All' && incident.urgency !== filterUrgency) return false;
      if (filterAnimal !== 'All' && incident.animalType !== filterAnimal) return false;
      if (filterStatus === 'Active' && isCaseCompleted(incident.status)) return false;
      if (filterStatus === 'Resolved' && !isCaseCompleted(incident.status)) return false;

      if (filterMaxDistanceKm !== 'All' && rescuerPos) {
        const dist = calculateDistanceKm(rescuerPos.lat, rescuerPos.lng, incident.latitude, incident.longitude);
        if (dist !== null && dist > parseFloat(filterMaxDistanceKm)) return false;
      }
      return true;
    });
  }, [cases, filterUrgency, filterAnimal, filterStatus, filterMaxDistanceKm, rescuerPos]);

  // Handlers
  const handleAcceptCase = async (incident) => {
    if (!isRescuerApproved) {
      toast.error('Your rescuer account must be approved before accepting cases.');
      return;
    }
    setIsProcessing(true);
    try {
      const updated = await acceptCase(incident.id || incident.trackingCode, {
        id: user.uid,
        name: user.displayName,
        organization: user.organization,
        phone: user.phone
      });
      setSelectedCase(updated);
      toast.success(`Case #${incident.trackingCode} assigned to you!`);
    } catch (err) {
      toast.error(err.message || 'Could not accept rescue case.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectCase = async (incident) => {
    const ok = await confirm({
      title: 'Pass Rescue Request?',
      message: `Pass #${incident.trackingCode} (${incident.animalType}) to the next available nearby responder?`,
      confirmText: 'Pass to Next Unit',
      cancelText: 'Keep Visible'
    });
    if (!ok) return;

    try {
      await rejectCase(incident.id || incident.trackingCode, user.uid, 'Passed by responder');
      toast.info(`Case #${incident.trackingCode} passed to nearby units.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateWorkflowStatus = async (incident, nextStatus) => {
    setIsProcessing(true);
    try {
      const updated = await updateCaseStatus(incident.id || incident.trackingCode, nextStatus, statusNoteInput.trim());
      setSelectedCase(updated);
      setStatusNoteInput('');
      toast.success(`Status updated to "${nextStatus}"`);
    } catch (err) {
      toast.error('Failed to update status: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLogMedicalUpdate = async (e) => {
    e.preventDefault();
    if (!selectedCase || !medicalNoteInput.trim()) {
      toast.error('Please enter medical observation notes.');
      return;
    }
    setIsProcessing(true);
    try {
      const updated = await addMedicalUpdate(
        selectedCase.id || selectedCase.trackingCode,
        medicalNoteInput.trim(),
        medicalConditionInput,
        user?.displayName || 'Rescuer'
      );
      setSelectedCase(updated);
      setMedicalNoteInput('');
      toast.success('Medical condition update logged to patient timeline.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAmbulanceChange = (next) => {
    setAmbulanceStatus(next);
    localStorage.setItem('anicare_ambulance_status', next);
    toast.success(`Ambulance availability updated to "${next}"`);
  };

  const navItems = [
    { id: 'dispatch', label: 'Dispatch Overview', icon: LayoutDashboard },
    { id: 'requests', label: 'Available Requests', icon: AlertCircle, badge: availableRequests.length },
    { id: 'active', label: 'Active Rescues', icon: ClipboardList, badge: myActiveRescues.length },
    { id: 'history', label: 'Rescue History', icon: History, badge: completedHistory.length },
    { id: 'ambulance', label: 'Ambulance & Gear', icon: Truck },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'profile', label: 'Rescuer Profile', icon: User }
  ];

  const currentAmbMeta = AMBULANCE_STATUSES.find((s) => s.id === ambulanceStatus) || AMBULANCE_STATUSES[0];

  const headerExtra = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setActiveNav('ambulance')}
        className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-[#E5E9EC] ${currentAmbMeta.badge}`}
      >
        <span className={`w-2 h-2 rounded-full ${currentAmbMeta.dot}`} />
        <span>Ambulance: {ambulanceStatus}</span>
      </button>

      <button
        type="button"
        onClick={toggleRescuerApprovalState}
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF3F7] hover:bg-[#D8FAF3] text-[#10192D] text-xs font-bold transition-colors"
        title="Toggle Approved/Pending verification state for testing"
      >
        <RefreshCw className="w-3.5 h-3.5 text-[#07865F]" />
        <span>{isRescuerApproved ? 'Verified' : 'Pending'}</span>
      </button>
    </div>
  );

  return (
    <DashboardShell
      navItems={navItems}
      activeTab={activeNav}
      onSelectTab={setActiveNav}
      roleLabel="Verified Rescuer Grid"
      roleBadgeColor="bg-[#D8FAF3] text-[#006B63]"
      headerExtra={headerExtra}
    >
      {/* VIEW: PROFILE */}
      {activeNav === 'profile' && (
        <UserProfileView onBack={() => setActiveNav('dispatch')} />
      )}

      {/* VIEW: LEADERBOARD */}
      {activeNav === 'leaderboard' && (
        <Leaderboard onBack={() => setActiveNav('dispatch')} />
      )}

      {/* VIEW: AMBULANCE & GEAR */}
      {activeNav === 'ambulance' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E9EC] pb-4">
              <div>
                <h2 className="text-xl font-black font-heading text-[#10192D] flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#07865F]" />
                  <span>Ambulance Availability & Unit Readiness</span>
                </h2>
                <p className="text-xs text-[#667085] mt-0.5">
                  Control your live dispatch visibility for high-urgency GPS emergency assignments.
                </p>
              </div>
              <motion.span
                key={ambulanceStatus}
                initial={{ opacity: 0.7, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${currentAmbMeta.badge}`}
              >
                <span className="relative flex h-2.5 w-2.5">
                  {ambulanceStatus !== 'Off Duty' && (
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${currentAmbMeta.dot} opacity-75`} />
                  )}
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${currentAmbMeta.dot}`} />
                </span>
                {currentAmbMeta.label}
              </motion.span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {AMBULANCE_STATUSES.map((status) => (
                <motion.button
                  key={status.id}
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ y: -2 }}
                  type="button"
                  onClick={() => handleAmbulanceChange(status.id)}
                  className={`p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                    ambulanceStatus === status.id
                      ? 'border-[#07865F] bg-[#D8FAF3]/50 shadow-sm ring-2 ring-[#07865F]/20'
                      : 'border-[#E5E9EC] bg-[#FAFAF8] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${status.dot}`} />
                    <span className="text-xs font-extrabold text-[#10192D]">{status.id}</span>
                  </div>
                  <p className="text-[11px] text-[#667085]">{status.label}</p>
                </motion.button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#E5E9EC] space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#667085]">
                  Assigned Rescue Vehicle
                </label>
                <input
                  type="text"
                  value={ambulanceUnit}
                  onChange={(e) => setAmbulanceUnit(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#E5E9EC] rounded-xl text-xs font-bold text-[#10192D] outline-none focus:border-[#07865F]"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#E5E9EC] space-y-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#667085]">
                  GPS Telemetry Signal
                </span>
                <p className="text-xs font-bold text-[#10192D] flex items-center gap-1.5 pt-1">
                  <Compass className="w-4 h-4 text-[#07865F]" />
                  <span>
                    {rescuerGpsStatus === 'active' ? 'Live Device GPS' : 'Bangalore Grid Center'} ({rescuerPos.lat.toFixed(4)}, {rescuerPos.lng.toFixed(4)})
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: AVAILABLE REQUESTS */}
      {activeNav === 'requests' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black font-heading text-[#10192D]">
                Nearby Emergency Requests ({availableRequests.length})
              </h2>
              <p className="text-xs text-[#667085] mt-0.5">
                Sorted nearest first using live GPS coordinates. Accept to lock assignment or pass to nearby units.
              </p>
            </div>
            <span className="text-xs font-bold text-[#006B63] bg-[#D8FAF3] px-3 py-1.5 rounded-xl">
              Proximity Grid Active
            </span>
          </div>

          {availableRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E9EC] space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[#07865F] mx-auto" />
              <h3 className="font-extrabold text-base text-[#10192D]">All Emergency Requests Assigned</h3>
              <p className="text-xs text-[#667085]">New citizen emergency reports will appear here automatically.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <AnimatePresence mode="popLayout">
              {availableRequests.map((incident, idx) => (
                <motion.div
                  layout
                  key={incident.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.26, delay: Math.min(idx * 0.04, 0.24), ease: EASE_SMOOTH }}
                  whileHover={{ y: -3 }}
                  className="bg-white rounded-3xl p-5 border border-[#E5E9EC] shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between space-y-4"
                >
                  <div className="flex gap-4">
                    {incident.photoUrl ? (
                      <img
                        src={incident.photoUrl}
                        alt={incident.animalType}
                        className="w-24 h-24 rounded-2xl object-cover border border-[#E5E9EC] shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-2xl bg-[#EFF3F7] flex items-center justify-center text-3xl shrink-0">
                        🐾
                      </div>
                    )}

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#006B63] bg-[#D8FAF3] px-2 py-0.5 rounded-md">
                          #{incident.trackingCode}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          incident.urgency === 'High'
                            ? 'bg-red-100 text-red-700'
                            : incident.urgency === 'Medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#CFF7E8] text-[#006B63]'
                        }`}>
                          {incident.urgency} Priority
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-[#10192D] font-heading truncate">
                        {incident.animalType} ({incident.animalSubcategory || 'Street'})
                      </h4>
                      <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">
                        {incident.injuryDescription}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                        <span className="font-bold text-[#07865F] flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {incident.address}
                        </span>
                        {incident.distanceKm !== null && (
                          <span className="font-mono font-bold text-[#10192D] bg-[#EFF3F7] px-2 py-0.5 rounded-md">
                            {incident.distanceKm} km away
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E9EC] flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleAcceptCase(incident)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Accept Rescue</span>
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleRejectCase(incident)}
                      className="py-2.5 px-4 rounded-xl bg-[#EFF3F7] hover:bg-red-50 text-[#667085] hover:text-red-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject / Pass</span>
                    </button>
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* VIEW: RESCUE HISTORY */}
      {activeNav === 'history' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs">
            <h2 className="text-xl font-black font-heading text-[#10192D]">
              Completed Rescue History ({completedHistory.length})
            </h2>
            <p className="text-xs text-[#667085] mt-0.5">
              Archive of resolved animal rescue missions, veterinary treatments, and outcomes.
            </p>
          </div>

          {completedHistory.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#E5E9EC] text-xs text-[#667085]">
              No completed rescue cases logged yet.
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#E5E9EC] shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EFF3F7] text-[#10192D] font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-4">Tracking ID</th>
                      <th className="p-4">Animal</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Responder</th>
                      <th className="p-4">Outcome / Condition</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E9EC]">
                    {completedHistory.map((c) => (
                      <tr key={c.id} className="hover:bg-[#FAFAF8]">
                        <td className="p-4 font-mono font-bold text-[#07865F]">#{c.trackingCode}</td>
                        <td className="p-4 font-bold text-[#10192D]">{c.animalType}</td>
                        <td className="p-4 text-[#667085]">{c.address}</td>
                        <td className="p-4 text-[#10192D] font-semibold">{c.assignedRescuerName || 'Rescuer Unit'}</td>
                        <td className="p-4 text-[#667085]">{c.medicalCondition || 'Stabilized'}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#CFF7E8] text-[#006B63] text-[10px] font-extrabold">
                            Rescue Completed
                          </span>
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

      {/* VIEW: DISPATCH OVERVIEW OR ACTIVE RESCUES */}
      {(activeNav === 'dispatch' || activeNav === 'active') && (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Stats Row (Only on Dispatch Overview) */}
          {activeNav === 'dispatch' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                  whileHover={{ y: -3 }}
                  className="bg-white p-5 rounded-3xl border border-[#E5E9EC] shadow-2xs space-y-1"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">Available Requests</span>
                  <p className="text-3xl font-black font-heading text-red-600">
                    <CountUpNumber value={availableRequests.length} duration={0.7} />
                  </p>
                  <p className="text-[11px] text-[#667085]">Awaiting unit acceptance</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -3 }}
                  className="bg-white p-5 rounded-3xl border border-[#E5E9EC] shadow-2xs space-y-1"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">My Active Rescues</span>
                  <p className="text-3xl font-black font-heading text-amber-600">
                    <CountUpNumber value={myActiveRescues.length} duration={0.7} />
                  </p>
                  <p className="text-[11px] text-[#667085]">Assigned to your unit</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -3 }}
                  className="bg-white p-5 rounded-3xl border border-[#E5E9EC] shadow-2xs space-y-1"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">Completed Missions</span>
                  <p className="text-3xl font-black font-heading text-[#07865F]">
                    <CountUpNumber value={completedHistory.length} duration={0.7} />
                  </p>
                  <p className="text-[11px] text-[#006B63]">Safely rescued & treated</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -3 }}
                  className="bg-white p-5 rounded-3xl border border-[#E5E9EC] shadow-2xs space-y-1"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085] flex items-center justify-between">
                    <span>Ambulance Status</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${currentAmbMeta.dot} ${ambulanceStatus !== 'Off Duty' ? 'animate-pulse' : ''}`} />
                  </span>
                  <p className="text-xl font-black font-heading text-[#10192D] pt-1">{ambulanceStatus}</p>
                  <p className="text-[11px] text-[#07865F] font-semibold">{ambulanceUnit.split(' ')[0]}</p>
                </motion.div>
              </div>

              {/* Interactive Map with Report Markers */}
              <div className="bg-white rounded-3xl p-5 border border-[#E5E9EC] shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-extrabold text-[#10192D] text-sm font-heading flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#07865F]" /> Real-Time Emergency Dispatch Map
                  </h3>
                  <span className="text-xs font-semibold text-[#667085]">
                    Showing {filteredCases.length} pins • Click a marker to inspect
                  </span>
                </div>

                <IncidentMap
                  cases={filteredCases}
                  selectedCaseId={selectedCase?.id}
                  onSelectCase={(incident) => setSelectedCase(incident)}
                  userRole="rescuer"
                  rescuerPos={rescuerPos}
                />
              </div>

              {/* Filters */}
              <div className="bg-white p-4 rounded-2xl border border-[#E5E9EC] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#10192D]">
                  <Filter className="w-4 h-4 text-[#07865F]" />
                  <span>Filter Incident Feed:</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="p-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl font-semibold"
                  >
                    <option value="Active">Active Cases</option>
                    <option value="All">All Statuses</option>
                    <option value="Resolved">Completed Only</option>
                  </select>

                  <select
                    value={filterMaxDistanceKm}
                    onChange={(e) => setFilterMaxDistanceKm(e.target.value)}
                    className="p-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl font-semibold"
                  >
                    <option value="All">All Distances</option>
                    <option value="2">Within 2 km</option>
                    <option value="5">Within 5 km</option>
                    <option value="10">Within 15 km</option>
                  </select>

                  <select
                    value={filterUrgency}
                    onChange={(e) => setFilterUrgency(e.target.value)}
                    className="p-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl font-semibold"
                  >
                    <option value="All">All Priorities</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>

                  <select
                    value={filterAnimal}
                    onChange={(e) => setFilterAnimal(e.target.value)}
                    className="p-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl font-semibold"
                  >
                    <option value="All">All Animals</option>
                    <option value="Dog">Dogs</option>
                    <option value="Cat">Cats</option>
                    <option value="Bird">Birds</option>
                    <option value="Cattle">Cattle</option>
                    <option value="Wildlife">Wildlife</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Master-Detail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Case List */}
            <div className="lg:col-span-5 space-y-3">
              {(activeNav === 'active' ? myActiveRescues : filteredCases).length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center text-[#667085] border border-[#E5E9EC] space-y-2">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-bold text-[#10192D] text-sm">No Cases in This View</p>
                  <p className="text-xs">Adjust filters or accept an available request.</p>
                </div>
              ) : (
                (activeNav === 'active' ? myActiveRescues : filteredCases).map((incident) => {
                  const isSelected = selectedCase?.id === incident.id;
                  const isAssignedToMe = incident.assignedRescuerId === user.uid;
                  const isTakenByOther = incident.assignedRescuerId && incident.assignedRescuerId !== user.uid;
                  const normStatus = normalizeCaseStatus(incident.status);
                  const distKm = rescuerPos
                    ? calculateDistanceKm(rescuerPos.lat, rescuerPos.lng, incident.latitude, incident.longitude)
                    : null;

                  return (
                    <motion.div
                      layout
                      key={incident.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                      whileHover={{ x: 3 }}
                      onClick={() => setSelectedCase(incident)}
                      className={`bg-white rounded-3xl p-4 border transition-colors cursor-pointer space-y-3 ${
                        isSelected
                          ? 'border-[#07865F] shadow-md ring-2 ring-[#07865F]/20'
                          : isAssignedToMe && !isCaseCompleted(normStatus)
                            ? 'border-[#07865F]/60 shadow-sm ring-1 ring-[#07865F]/15'
                            : 'border-[#E5E9EC] hover:border-[#07865F]/40 shadow-2xs'
                      }`}
                    >
                      <div className="flex gap-3.5">
                        {incident.photoUrl ? (
                          <img
                            src={incident.photoUrl}
                            alt={incident.animalType}
                            className="w-20 h-20 rounded-2xl object-cover border border-[#E5E9EC] shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-2xl bg-[#EFF3F7] flex items-center justify-center text-2xl shrink-0">
                            🐾
                          </div>
                        )}

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-[#667085]">#{incident.trackingCode}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              incident.urgency === 'High'
                                ? 'bg-red-600 text-white'
                                : incident.urgency === 'Medium'
                                ? 'bg-amber-500 text-white'
                                : 'bg-[#07865F] text-white'
                            }`}>
                              {incident.urgency}
                            </span>
                          </div>

                          <h4 className="font-extrabold text-[#10192D] text-sm truncate font-heading">
                            {incident.animalType} ({incident.animalSubcategory || 'Street'})
                          </h4>

                          <p className="text-xs text-[#667085] line-clamp-2">{incident.injuryDescription}</p>

                          <div className="pt-1 flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#006B63] bg-[#D8FAF3] px-2 py-0.5 rounded-md">
                              {normStatus}
                            </span>
                            {distKm !== null && (
                              <span className="font-mono text-[#10192D] font-bold text-[10px] bg-[#EFF3F7] px-2 py-0.5 rounded-md">
                                {distKm} km
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Accept / Reject strip for unassigned requests */}
                      {!isCaseCompleted(normStatus) && !incident.assignedRescuerId && (
                        <div className="pt-2.5 border-t border-[#E5E9EC] flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAcceptCase(incident);
                            }}
                            disabled={isProcessing}
                            className="flex-1 py-2 bg-gradient-to-r from-[#07865F] to-[#006B63] text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRejectCase(incident);
                            }}
                            className="px-3 py-2 bg-[#EFF3F7] hover:bg-red-50 text-[#667085] hover:text-red-700 font-bold text-xs rounded-xl"
                          >
                            Pass
                          </button>
                        </div>
                      )}

                      {isAssignedToMe && !isCaseCompleted(normStatus) && (
                        <div className="pt-2 border-t border-[#E5E9EC] text-[11px] font-bold text-[#07865F] flex items-center justify-between gap-1">
                          <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Assigned to you
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" /> Active
                          </span>
                        </div>
                      )}

                      {isTakenByOther && (
                        <div className="pt-2 border-t border-[#E5E9EC] text-[11px] text-[#667085] flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Managed by {incident.assignedRescuerName}
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Right Deep-Dive Control Panel */}
            <div className="lg:col-span-7">
              {selectedCase ? (
                <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-sm space-y-6 sticky top-20">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E9EC]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#006B63] bg-[#D8FAF3] px-2.5 py-1 rounded-lg">
                          #{selectedCase.trackingCode}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          selectedCase.urgency === 'High'
                            ? 'bg-red-600 text-white'
                            : selectedCase.urgency === 'Medium'
                            ? 'bg-amber-500 text-white'
                            : 'bg-[#07865F] text-white'
                        }`}>
                          {selectedCase.urgency} Urgency
                        </span>
                      </div>
                      <h3 className="text-2xl font-black font-heading text-[#10192D] mt-2">
                        {selectedCase.animalType} Rescue Case
                      </h3>
                      <p className="text-xs text-[#667085] flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#07865F]" /> {selectedCase.address}
                      </p>
                    </div>

                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selectedCase.latitude},${selectedCase.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-[#10192D] hover:bg-[#006B63] text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 shrink-0 transition-colors"
                    >
                      <Navigation className="w-4 h-4 text-[#CFF7E8]" /> GPS Directions
                    </a>
                  </div>

                  {/* 6-Stage Workflow Progress Control (Required in Section 5) */}
                  <div className="bg-[#FAFAF8] p-4 rounded-2xl border border-[#E5E9EC] space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-xs uppercase tracking-wider text-[#10192D]">
                        Rescue Workflow Stages
                      </h4>
                      <span className="text-xs font-bold text-[#07865F]">
                        Current: {normalizeCaseStatus(selectedCase.status)}
                      </span>
                    </div>

                    <AnimatedProgressBar
                      percent={((Math.max(0, RESCUE_STATUS_STEPS.indexOf(normalizeCaseStatus(selectedCase.status))) + 1) / RESCUE_STATUS_STEPS.length) * 100}
                      heightClass="h-2"
                    />

                    {!selectedCase.assignedRescuerId && !isCaseCompleted(selectedCase.status) && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAcceptCase(selectedCase)}
                          disabled={isProcessing}
                          className="flex-1 py-3 bg-gradient-to-r from-[#07865F] to-[#006B63] text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
                        >
                          <ShieldCheck className="w-4 h-4" /> Accept Rescue Case
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectCase(selectedCase)}
                          className="px-4 py-3 bg-white border border-[#E5E9EC] hover:bg-red-50 text-[#667085] hover:text-red-700 font-bold text-xs rounded-xl"
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {selectedCase.assignedRescuerId === user.uid && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {RESCUE_STATUS_STEPS.map((stage) => {
                            const currentNorm = normalizeCaseStatus(selectedCase.status);
                            const isCurrent = currentNorm === stage;
                            return (
                              <button
                                key={stage}
                                type="button"
                                disabled={isProcessing || isCurrent}
                                onClick={() => handleUpdateWorkflowStatus(selectedCase, stage)}
                                className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all text-center ${
                                  isCurrent
                                    ? 'bg-[#07865F] text-white border-[#07865F] shadow-sm'
                                    : 'bg-white hover:bg-[#D8FAF3]/60 text-[#10192D] border-[#E5E9EC]'
                                }`}
                              >
                                {stage}
                              </button>
                            );
                          })}
                        </div>

                        <input
                          type="text"
                          value={statusNoteInput}
                          onChange={(e) => setStatusNoteInput(e.target.value)}
                          placeholder="Optional note before clicking a stage above..."
                          className="w-full p-2.5 bg-white border border-[#E5E9EC] rounded-xl text-xs outline-none focus:border-[#07865F]"
                        />
                      </div>
                    )}

                    {/* Contact Reporter */}
                    <div className="pt-3 border-t border-[#E5E9EC] flex items-center justify-between text-xs">
                      <span className="text-[#667085] font-medium">Reporter Contact:</span>
                      {selectedCase.privacyConsent && selectedCase.reporterPhone ? (
                        <button
                          type="button"
                          onClick={() => setShowContactModal(true)}
                          className="px-3 py-1.5 bg-[#10192D] text-white font-bold text-xs rounded-lg hover:bg-[#006B63] flex items-center gap-1.5 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#CFF7E8]" /> Contact Reporter
                        </button>
                      ) : (
                        <span className="text-[#667085] text-[11px] italic flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Restricted / Anonymous
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Photo & Injury Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {selectedCase.photoUrl && (
                      <div className="rounded-2xl overflow-hidden border border-[#E5E9EC] h-52 bg-slate-900">
                        <img src={selectedCase.photoUrl} alt={selectedCase.animalType} className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="space-y-3">
                      <div>
                        <h5 className="font-bold text-[#10192D] uppercase tracking-wider text-[10px]">Reported Injuries</h5>
                        <p className="p-3 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl text-[#667085] mt-1 leading-relaxed">
                          {selectedCase.injuryDescription}
                        </p>
                      </div>

                      <div>
                        <h5 className="font-bold text-[#10192D] uppercase tracking-wider text-[10px]">Current Medical Condition</h5>
                        <p className="p-3 bg-[#D8FAF3]/50 border border-[#07865F]/20 rounded-xl text-[#006B63] font-bold mt-1">
                          {selectedCase.medicalCondition || 'Awaiting field clinical update'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Medical Condition Update Form (Required in Section 5) */}
                  {selectedCase.assignedRescuerId === user.uid && (
                    <form onSubmit={handleLogMedicalUpdate} className="bg-[#EFF3F7]/70 p-4 rounded-2xl border border-[#E5E9EC] space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-[#10192D] flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4 text-[#07865F]" />
                          <span>Log Medical Condition Update</span>
                        </h4>
                        <Activity className="w-4 h-4 text-[#006B63]" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <select
                          value={medicalConditionInput}
                          onChange={(e) => setMedicalConditionInput(e.target.value)}
                          className="p-2.5 bg-white border border-[#E5E9EC] rounded-xl font-bold text-[#10192D] outline-none"
                        >
                          <option value="Stable — Under Observation">Stable — Under Observation</option>
                          <option value="Critical — Immediate Trauma Care">Critical — Immediate Trauma Care</option>
                          <option value="First Aid Administered">First Aid Administered</option>
                          <option value="Undergoing Vet Surgery / IV Fluids">Undergoing Vet Surgery / IV Fluids</option>
                          <option value="Recovered & Ready for Release/Foster">Recovered & Ready for Release/Foster</option>
                        </select>

                        <input
                          type="text"
                          value={medicalNoteInput}
                          onChange={(e) => setMedicalNoteInput(e.target.value)}
                          placeholder="Vitals, wound dressing, hospital transfer notes..."
                          className="p-2.5 bg-white border border-[#E5E9EC] rounded-xl outline-none focus:border-[#07865F]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="px-4 py-2 rounded-xl bg-[#07865F] hover:bg-[#006B63] text-white font-bold text-xs shadow-2xs transition-colors"
                      >
                        Save Medical Update
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center text-[#667085] border border-[#E5E9EC]">
                  <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="font-bold text-[#10192D]">No Rescue Case Selected</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Contact Reporter Modal */}
      <AnimatePresence>
        {showContactModal && selectedCase && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-[#10192D]/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
              className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-[#E5E9EC]"
            >
              <h3 className="font-bold text-[#10192D] text-base font-heading flex items-center gap-2">
                <Phone className="w-5 h-5 text-[#07865F]" /> Reporter Contact Information
              </h3>
              <div className="bg-[#FAFAF8] p-4 rounded-2xl border border-[#E5E9EC] text-xs space-y-2">
                <p>Name: <strong className="text-[#10192D]">{selectedCase.reporterName || 'Anonymous Citizen'}</strong></p>
                <p>Phone: <strong className="text-[#07865F] font-mono text-sm">{selectedCase.reporterPhone}</strong></p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`tel:${selectedCase.reporterPhone}`}
                  className="flex-1 py-2.5 bg-[#07865F] hover:bg-[#006B63] text-white font-bold text-xs rounded-xl text-center shadow"
                >
                  Call Now
                </a>
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="px-4 py-2.5 bg-[#EFF3F7] text-[#10192D] font-bold text-xs rounded-xl"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
