import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CountUpNumber, EASE_SMOOTH } from '../Motion/MotionPrimitives';
import AdoptionManagement from './AdoptionManagement';
import DashboardShell from '../Navigation/DashboardShell';
import {
  subscribeToRescuers,
  updateRescuerStatus,
  registerRescuer,
  subscribeToOrganizations,
  addOrganization,
  subscribeToCases,
  updateCaseStatus,
  normalizeCaseStatus,
  isCaseCompleted,
  RESCUE_STATUS_STEPS
} from '../../services/dbService';
import {
  subscribeToAdoptionListings,
  subscribeToAdoptionEnquiries,
  calculateAdoptionStats
} from '../../services/adoptionService';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import {
  ShieldCheck,
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Loader2,
  BarChart3,
  Download,
  CheckCircle2,
  Building2,
  FileText,
  UserPlus,
  UserCheck,
  HeartHandshake,
  Users,
  Sparkles,
  TrendingUp,
  Filter,
  Eye,
  EyeOff,
  Search,
  Activity,
  Ban,
  Check
} from 'lucide-react';

const CHART_COLORS = ['#07865F', '#006B63', '#10192D', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const {
    user,
    loginWithEmail,
    loginWithDemoAccount,
    getAllUsers,
    toggleUserAccountStatus,
    isFirebaseConfigured
  } = useAuth();
  const { toast, confirm } = useToast();

  // Auto-unlock if already authenticated as Admin via WelcomeRoleScreen; otherwise gate with login
  const [isPortalUnlocked, setIsPortalUnlocked] = useState(() => user?.role === 'admin');

  useEffect(() => {
    if (user?.role === 'admin') {
      setIsPortalUnlocked(true);
    }
  }, [user?.role]);

  // Admin Gate Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Admin Navigation Tab: 'overview' | 'cases' | 'citizens' | 'rescuers' | 'adoptions' | 'organizations'
  const [activeTab, setActiveTab] = useState('overview');

  // Database state
  const [cases, setCases] = useState([]);
  const [rescuers, setRescuers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [adoptionListings, setAdoptionListings] = useState([]);
  const [adoptionEnquiries, setAdoptionEnquiries] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState(() => (getAllUsers ? getAllUsers() : []));

  // Filters & Modals
  const [caseFilter, setCaseFilter] = useState('All');
  const [caseSearch, setCaseSearch] = useState('');
  const [selectedCaseModal, setSelectedCaseModal] = useState(null);
  const [citizenSearch, setCitizenSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('All');

  const [showOrgModal, setShowOrgModal] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgType, setNewOrgType] = useState('Pet Hospital');
  const [newOrgContact, setNewOrgContact] = useState('');
  const [newOrgPhone, setNewOrgPhone] = useState('');
  const [newOrgAddress, setNewOrgAddress] = useState('');

  const [showRescuerModal, setShowRescuerModal] = useState(false);
  const [rescuerName, setRescuerName] = useState('');
  const [rescuerEmail, setRescuerEmail] = useState('');
  const [rescuerPhone, setRescuerPhone] = useState('');
  const [rescuerOrg, setRescuerOrg] = useState('');
  const [rescuerCert, setRescuerCert] = useState('');
  const [rescuerZone, setRescuerZone] = useState('');

  useEffect(() => {
    if (!isPortalUnlocked) return;
    const unsubRescuers = subscribeToRescuers(setRescuers);
    const unsubOrgs = subscribeToOrganizations(setOrganizations);
    const unsubCases = subscribeToCases(setCases);
    const unsubAdoptions = subscribeToAdoptionListings(setAdoptionListings);
    const unsubEnquiries = subscribeToAdoptionEnquiries(setAdoptionEnquiries);
    setRegisteredUsers(getAllUsers ? getAllUsers() : []);

    return () => {
      unsubRescuers && unsubRescuers();
      unsubOrgs && unsubOrgs();
      unsubCases && unsubCases();
      unsubAdoptions && unsubAdoptions();
      unsubEnquiries && unsubEnquiries();
    };
  }, [isPortalUnlocked]);

  // Admin Gate Handlers
  const handleAdminLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const cleanEmail = loginEmail.trim().toLowerCase();
      if (!cleanEmail || !loginPassword.trim()) {
        throw new Error('Please enter both administrative email and password.');
      }
      await loginWithEmail(cleanEmail, loginPassword, 'admin');
      setIsPortalUnlocked(true);
      toast.success('Administrator session authenticated.');
    } catch (err) {
      setLoginError(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleQuickDemoAdmin = async () => {
    setLoginLoading(true);
    try {
      await loginWithDemoAccount('admin');
      setIsPortalUnlocked(true);
      toast.success('Authenticated as Control Center Admin.');
    } catch (err) {
      setLoginError('Could not authenticate administrator.');
    } finally {
      setLoginLoading(false);
    }
  };

  // Citizens List
  const citizensList = useMemo(() => {
    return registeredUsers.filter((u) => {
      if (u.role !== 'citizen') return false;
      if (citizenSearch.trim()) {
        const q = citizenSearch.toLowerCase();
        return (
          (u.displayName && u.displayName.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.address && u.address.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [registeredUsers, citizenSearch]);

  // Analytics & Recharts Datasets
  const analytics = useMemo(() => {
    const totalCases = cases.length;
    const resolvedCases = cases.filter((c) => isCaseCompleted(c.status)).length;
    const activeDispatches = cases.filter((c) => !isCaseCompleted(c.status)).length;
    const resolutionRate = totalCases > 0 ? ((resolvedCases / totalCases) * 100).toFixed(1) : '0.0';

    const highUrgency = cases.filter((c) => c.urgency === 'High').length;
    const mediumUrgency = cases.filter((c) => c.urgency === 'Medium').length;
    const lowUrgency = cases.filter((c) => c.urgency === 'Low').length;

    const species = {
      Dog: cases.filter((c) => c.animalType === 'Dog').length,
      Cat: cases.filter((c) => c.animalType === 'Cat').length,
      Bird: cases.filter((c) => c.animalType === 'Bird').length,
      Cattle: cases.filter((c) => c.animalType === 'Cattle' || c.animalType === 'Cow').length,
      Wildlife: cases.filter((c) => !['Dog', 'Cat', 'Bird', 'Cattle', 'Cow'].includes(c.animalType)).length
    };

    const speciesChartData = [
      { name: 'Dogs', count: species.Dog },
      { name: 'Cats', count: species.Cat },
      { name: 'Birds', count: species.Bird },
      { name: 'Cattle', count: species.Cattle },
      { name: 'Wildlife', count: species.Wildlife }
    ];

    const urgencyPieData = [
      { name: 'High Urgency', value: highUrgency || 1, color: '#dc2626' },
      { name: 'Medium Urgency', value: mediumUrgency || 1, color: '#f59e0b' },
      { name: 'Low Urgency', value: lowUrgency || 1, color: '#07865F' }
    ];

    const trendChartData = [
      { day: 'Mon', reports: 14, resolved: 12 },
      { day: 'Tue', reports: 18, resolved: 15 },
      { day: 'Wed', reports: 12, resolved: 11 },
      { day: 'Thu', reports: 22, resolved: 19 },
      { day: 'Fri', reports: 26, resolved: 23 },
      { day: 'Sat', reports: 29, resolved: 25 },
      { day: 'Today', reports: Math.max(totalCases, 6), resolved: resolvedCases }
    ];

    const adoptionStats = calculateAdoptionStats(adoptionListings, adoptionEnquiries);

    return {
      totalCases,
      resolvedCases,
      activeDispatches,
      resolutionRate,
      highUrgency,
      mediumUrgency,
      lowUrgency,
      species,
      speciesChartData,
      urgencyPieData,
      trendChartData,
      adoptionStats
    };
  }, [cases, adoptionListings, adoptionEnquiries]);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const norm = normalizeCaseStatus(c.status);
      if (caseFilter !== 'All' && c.urgency !== caseFilter && norm !== caseFilter) return false;
      if (caseSearch.trim()) {
        const q = caseSearch.toLowerCase();
        return (
          (c.trackingCode && c.trackingCode.toLowerCase().includes(q)) ||
          (c.animalType && c.animalType.toLowerCase().includes(q)) ||
          (c.address && c.address.toLowerCase().includes(q)) ||
          (c.assignedRescuerName && c.assignedRescuerName.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [cases, caseFilter, caseSearch]);

  const filteredOrgs = useMemo(() => {
    if (orgFilter === 'All') return organizations;
    return organizations.filter((o) => o.type === orgFilter);
  }, [organizations, orgFilter]);

  // Action handlers
  const handleUpdateCaseStatus = async (caseId, nextStatus) => {
    await updateCaseStatus(caseId, nextStatus, `Updated by Admin (${user?.displayName || 'Control Center'})`);
    toast.success(`Case #${caseId} moved to "${nextStatus}"`);
    if (selectedCaseModal && (selectedCaseModal.id === caseId || selectedCaseModal.trackingCode === caseId)) {
      setSelectedCaseModal((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  const handleApproveRescuer = async (rescuer) => {
    await updateRescuerStatus(rescuer.id, 'Approved');
    toast.success(`Rescuer "${rescuer.name}" approved for live dispatch!`);
  };

  const handleRejectRescuer = async (rescuer) => {
    const ok = await confirm({
      title: 'Reject Rescuer Application?',
      message: `Reject rescue verification for ${rescuer.name}? They will not be able to accept live emergency dispatches.`,
      confirmText: 'Reject Application',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;
    await updateRescuerStatus(rescuer.id, 'Rejected');
    toast.info(`Rescuer "${rescuer.name}" marked as Rejected.`);
  };

  const handleToggleCitizenStatus = async (citizen) => {
    const isSuspended = citizen.accountStatus === 'Suspended';
    const ok = await confirm({
      title: isSuspended ? 'Reactivate Citizen Account?' : 'Suspend Citizen Account?',
      message: isSuspended
        ? `Restore full AniCare access for ${citizen.displayName}?`
        : `Temporarily suspend ${citizen.displayName} (${citizen.email}) from signing in?`,
      confirmText: isSuspended ? 'Reactivate' : 'Suspend Account',
      variant: isSuspended ? 'primary' : 'danger'
    });
    if (!ok) return;

    const updated = toggleUserAccountStatus(citizen.uid);
    setRegisteredUsers(updated);
    toast.success(`${citizen.displayName}'s account is now ${isSuspended ? 'Active' : 'Suspended'}.`);
  };

  const handleRegisterRescuerSubmit = async (e) => {
    e.preventDefault();
    if (!rescuerName || !rescuerPhone) return;
    await registerRescuer({
      name: rescuerName,
      email: rescuerEmail,
      phone: rescuerPhone,
      organization: rescuerOrg,
      verifiedCertificate: rescuerCert,
      operatingZone: rescuerZone
    });
    toast.success(`Rescuer "${rescuerName}" registered to approval queue.`);
    setRescuerName('');
    setRescuerEmail('');
    setRescuerPhone('');
    setRescuerOrg('');
    setRescuerCert('');
    setRescuerZone('');
    setShowRescuerModal(false);
  };

  const handleAddOrganizationSubmit = async (e) => {
    e.preventDefault();
    if (!newOrgName || !newOrgPhone) return;
    await addOrganization({
      name: newOrgName,
      type: newOrgType,
      contactPerson: newOrgContact,
      phone: newOrgPhone,
      address: newOrgAddress
    });
    toast.success(`"${newOrgName}" added to Care Network!`);
    setNewOrgName('');
    setNewOrgPhone('');
    setNewOrgContact('');
    setNewOrgAddress('');
    setShowOrgModal(false);
  };

  const handleExportSummary = () => {
    const report = `=====================================================================
ANICARE PLATFORM ANALYTICS & RESCUE TELEMETRY REPORT
Generated: ${new Date().toLocaleString()}
=====================================================================
Total Emergency Reports: ${analytics.totalCases}
Active Dispatches: ${analytics.activeDispatches}
Completed Rescues: ${analytics.resolvedCases} (${analytics.resolutionRate}%)
Registered Rescuers: ${rescuers.length} (${rescuers.filter((r) => r.status === 'Approved').length} Approved)
Registered Citizens: ${citizensList.length}
Available Adoptable Pets: ${analytics.adoptionStats.totalAvailable}
Animals Adopted: ${analytics.adoptionStats.totalAdopted}
Partner Hospitals & NGOs: ${organizations.length}
=====================================================================`;
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AniCare_Admin_Report_${Date.now()}.txt`;
    link.click();
    toast.success('Executive analytics report exported!');
  };

  // GATE VIEW IF NOT ADMIN
  if (!isPortalUnlocked) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center p-4 animate-fade-in">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E5E9EC] shadow-2xl p-8 space-y-6 text-[#10192D]">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#07865F] to-[#10192D] text-white flex items-center justify-center mx-auto shadow-lg">
              <ShieldCheck className="w-8 h-8 text-[#CFF7E8]" />
            </div>
            <span className="inline-block bg-[#D8FAF3] text-[#006B63] text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full">
              Restricted Governance Portal
            </span>
            <h2 className="text-2xl font-black font-heading">Admin Portal Login</h2>
            <p className="text-xs text-[#667085]">
              Authenticate with authorized administrator credentials to open the control dashboard.
            </p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[#10192D] mb-1">Administrator Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#667085] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@anicare.org"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl outline-none focus:border-[#07865F]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#10192D] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#667085] absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl outline-none focus:border-[#07865F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-[#667085]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-[#10192D] hover:bg-black text-white font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2"
            >
              {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Sign In & Open Portal</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <button
            type="button"
            onClick={handleQuickDemoAdmin}
            className="w-full py-2.5 px-4 bg-[#D8FAF3]/60 hover:bg-[#CFF7E8] text-[#006B63] text-xs font-bold rounded-xl border border-[#07865F]/20 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>1-Click Demo Admin (admin@anicare.org)</span>
          </button>
        </div>
      </div>
    );
  }

  const pendingRescuersCount = rescuers.filter((r) => r.status === 'Pending').length;

  const navItems = [
    { id: 'overview', label: 'Platform Analytics', icon: BarChart3 },
    { id: 'cases', label: 'Rescue Monitoring', icon: Activity, badge: analytics.activeDispatches },
    { id: 'citizens', label: 'Citizen Accounts', icon: Users, badge: citizensList.length },
    { id: 'rescuers', label: 'Rescuer Approvals', icon: UserCheck, badge: pendingRescuersCount },
    { id: 'adoptions', label: 'Adoption Moderation', icon: HeartHandshake, badge: analytics.adoptionStats.pendingApproval },
    { id: 'organizations', label: 'NGOs & Hospitals', icon: Building2, badge: organizations.length }
  ];

  const headerExtra = (
    <button
      type="button"
      onClick={handleExportSummary}
      className="px-3.5 py-2 bg-[#10192D] hover:bg-[#006B63] text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors"
    >
      <Download className="w-3.5 h-3.5 text-[#CFF7E8]" />
      <span className="hidden sm:inline">Export Report</span>
    </button>
  );

  return (
    <DashboardShell
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      roleLabel="Admin Control Center"
      roleBadgeColor="bg-[#10192D] text-[#CFF7E8]"
      headerExtra={headerExtra}
    >
      {/* TAB 1: PLATFORM ANALYTICS & CHARTS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 6 KPI Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { label: 'Total Reports', val: analytics.totalCases, sub: 'Emergency logs', color: 'text-[#10192D]' },
              { label: 'Active Rescues', val: analytics.activeDispatches, sub: 'Units in field', color: 'text-amber-600' },
              { label: 'Completed Rescues', val: analytics.resolvedCases, sub: `${analytics.resolutionRate}% resolved`, color: 'text-[#07865F]' },
              { label: 'Users & Rescuers', val: citizensList.length + rescuers.length, sub: `${pendingRescuersCount} pending vet`, color: 'text-[#006B63]' },
              { label: 'Available Pets', val: analytics.adoptionStats.totalAvailable, sub: 'Adoption grid', color: 'text-[#10192D]' },
              { label: 'Animals Adopted', val: analytics.adoptionStats.totalAdopted, sub: `${analytics.adoptionStats.totalEnquiries} enquiries`, color: 'text-[#07865F]' }
            ].map((kpi, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.04, ease: EASE_SMOOTH }}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className="bg-white p-4 rounded-2xl border border-[#E5E9EC] shadow-2xs hover:shadow-md transition-shadow space-y-1"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] block">
                  {kpi.label}
                </span>
                <p className={`text-2xl font-black font-heading ${kpi.color}`}>
                  <CountUpNumber value={kpi.val} duration={0.75} />
                </p>
                <span className="text-[10px] font-semibold text-[#667085] block">{kpi.sub}</span>
              </motion.div>
            ))}
          </div>

          {/* Recharts Analytics Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* AreaChart: Weekly Rescue Volume */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.12, ease: EASE_SMOOTH }}
              className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#10192D] font-heading flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#07865F]" />
                    <span>Rescue Dispatch & Resolution Trend</span>
                  </h3>
                  <p className="text-xs text-[#667085]">Reports logged vs. rescues completed across the 7-day cycle</p>
                </div>
                <span className="text-[11px] font-bold text-[#006B63] bg-[#D8FAF3] px-2.5 py-1 rounded-full">
                  {isFirebaseConfigured ? 'Firestore Live' : 'Live Sync'}
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.trendChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#07865F" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#07865F" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10192D" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10192D" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EC" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#667085' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#667085' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#10192D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px'
                      }}
                    />
                    <Area type="monotone" dataKey="reports" name="Reports" stroke="#07865F" strokeWidth={2.5} fillOpacity={1} fill="url(#colorReports)" />
                    <Area type="monotone" dataKey="resolved" name="Completed" stroke="#10192D" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* PieChart: Urgency Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.18, ease: EASE_SMOOTH }}
              className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs space-y-4"
            >
              <div>
                <h3 className="text-base font-extrabold text-[#10192D] font-heading">
                  Urgency Severity Split
                </h3>
                <p className="text-xs text-[#667085]">Live triage breakdown of emergency cases</p>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.urgencyPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {analytics.urgencyPieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#10192D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="p-2 rounded-xl bg-red-50 border border-red-100">
                  <span className="font-bold text-red-700 block">High</span>
                  <span className="font-black text-sm text-[#10192D]">{analytics.highUrgency}</span>
                </div>
                <div className="p-2 rounded-xl bg-amber-50 border border-amber-100">
                  <span className="font-bold text-amber-700 block">Medium</span>
                  <span className="font-black text-sm text-[#10192D]">{analytics.mediumUrgency}</span>
                </div>
                <div className="p-2 rounded-xl bg-[#D8FAF3] border border-[#07865F]/20">
                  <span className="font-bold text-[#006B63] block">Low</span>
                  <span className="font-black text-sm text-[#10192D]">{analytics.lowUrgency}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Recharts Row 2: Species BarChart & Quick Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.22, ease: EASE_SMOOTH }}
              className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs space-y-4"
            >
              <div>
                <h3 className="text-base font-extrabold text-[#10192D] font-heading">
                  Rescue Incidents by Animal Species
                </h3>
                <p className="text-xs text-[#667085]">Live distribution across street dogs, cats, birds, cattle, and wildlife</p>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.speciesChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EC" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#667085' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#10192D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="count" name="Cases" radius={[8, 8, 0, 0]}>
                      {analytics.speciesChartData.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.26, ease: EASE_SMOOTH }}
              className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs flex flex-col justify-between space-y-4"
            >
              <div>
                <h3 className="text-base font-extrabold text-[#10192D] font-heading">
                  Quick Governance Actions
                </h3>
                <p className="text-xs text-[#667085]">Jump straight to active moderation queues</p>
              </div>

              <div className="space-y-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('rescuers')}
                  className="w-full p-3.5 rounded-2xl bg-[#FAFAF8] hover:bg-[#D8FAF3]/50 border border-[#E5E9EC] flex items-center justify-between transition-colors"
                >
                  <span className="font-bold text-[#10192D]">Pending Rescuer Approvals</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black">
                    {pendingRescuersCount} Waiting
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cases')}
                  className="w-full p-3.5 rounded-2xl bg-[#FAFAF8] hover:bg-[#D8FAF3]/50 border border-[#E5E9EC] flex items-center justify-between transition-colors"
                >
                  <span className="font-bold text-[#10192D]">Monitor Active Rescue Dispatches</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#CFF7E8] text-[#006B63] font-black">
                    {analytics.activeDispatches} Active
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('citizens')}
                  className="w-full p-3.5 rounded-2xl bg-[#FAFAF8] hover:bg-[#D8FAF3]/50 border border-[#E5E9EC] flex items-center justify-between transition-colors"
                >
                  <span className="font-bold text-[#10192D]">Manage Citizen Accounts</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF3F7] text-[#10192D] font-black">
                    {citizensList.length} Citizens
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* TAB 2: RESCUE MONITORING & ANIMAL REPORTS */}
      {activeTab === 'cases' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#E5E9EC]">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={caseSearch}
                onChange={(e) => setCaseSearch(e.target.value)}
                placeholder="Search by tracking code, animal type, rescuer, or Bangalore area..."
                className="w-full pl-10 pr-4 py-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl text-xs outline-none focus:border-[#07865F]"
              />
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto text-xs font-bold">
              <Filter className="w-3.5 h-3.5 text-[#667085]" />
              <select
                value={caseFilter}
                onChange={(e) => setCaseFilter(e.target.value)}
                className="bg-[#FAFAF8] border border-[#E5E9EC] text-xs font-bold text-[#10192D] rounded-xl px-3 py-2 outline-none"
              >
                <option value="All">All Cases ({cases.length})</option>
                <option value="High">High Urgency</option>
                <option value="Medium">Medium Urgency</option>
                <option value="Low">Low Urgency</option>
                <option value="Rescue Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5E9EC] shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#10192D]">
                <thead className="bg-[#EFF3F7] text-[#10192D] font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3.5">Tracking ID</th>
                    <th className="p-3.5">Species</th>
                    <th className="p-3.5">Priority</th>
                    <th className="p-3.5">Workflow Stage</th>
                    <th className="p-3.5">Assigned Rescuer</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E9EC]">
                  {filteredCases.map((c, idx) => {
                    const normStatus = normalizeCaseStatus(c.status);
                    return (
                      <motion.tr
                        key={c.id || c.trackingCode}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(idx * 0.025, 0.2) }}
                        className="hover:bg-[#FAFAF8] transition-colors"
                      >
                        <td className="p-3.5 font-mono font-bold text-[#07865F]">#{c.trackingCode}</td>
                        <td className="p-3.5 font-bold">{c.animalType}</td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            c.urgency === 'High'
                              ? 'bg-red-100 text-red-700'
                              : c.urgency === 'Medium'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#CFF7E8] text-[#006B63]'
                          }`}>
                            {c.urgency}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF3F7] text-[#10192D] font-bold text-[10px]">
                            {normStatus}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#667085]">{c.assignedRescuerName || 'Unassigned'}</td>
                        <td className="p-3.5 text-[#667085] truncate max-w-[180px]">{c.address}</td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedCaseModal(c)}
                              className="px-2.5 py-1.5 bg-[#EFF3F7] hover:bg-[#D8FAF3] text-[#10192D] rounded-lg text-[10px] font-bold"
                            >
                              Inspect
                            </button>
                            {!isCaseCompleted(normStatus) && (
                              <button
                                type="button"
                                onClick={() => handleUpdateCaseStatus(c.id || c.trackingCode, 'Rescue Completed')}
                                className="px-2.5 py-1.5 bg-[#07865F] hover:bg-[#006B63] text-white rounded-lg text-[10px] font-bold"
                              >
                                Complete
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CITIZEN ACCOUNTS MANAGEMENT */}
      {activeTab === 'citizens' && (
        <div className="space-y-5 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-[#10192D] text-lg font-heading">
                Registered Citizen Accounts ({citizensList.length})
              </h3>
              <p className="text-xs text-[#667085]">
                Review community reporters, contact details, and account active/suspended status.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={citizenSearch}
                onChange={(e) => setCitizenSearch(e.target.value)}
                placeholder="Search citizens by name or email..."
                className="w-full pl-9 pr-3 py-2 bg-[#FAFAF8] border border-[#E5E9EC] rounded-xl text-xs outline-none focus:border-[#07865F]"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5E9EC] shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EFF3F7] text-[#10192D] font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Citizen</th>
                    <th className="p-4">Email & Phone</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4">Account Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E9EC]">
                  {citizensList.map((citizen) => {
                    const isSuspended = citizen.accountStatus === 'Suspended';
                    return (
                      <tr key={citizen.uid} className="hover:bg-[#FAFAF8]">
                        <td className="p-4 font-extrabold text-[#10192D]">{citizen.displayName}</td>
                        <td className="p-4">
                          <span className="block font-semibold text-[#10192D]">{citizen.email}</span>
                          <span className="block text-[11px] text-[#667085] font-mono">{citizen.phone || 'N/A'}</span>
                        </td>
                        <td className="p-4 text-[#667085]">{citizen.address || 'Bangalore'}</td>
                        <td className="p-4 text-[#667085] font-mono">{citizen.joinedDate || '2026'}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                            isSuspended ? 'bg-red-100 text-red-700' : 'bg-[#CFF7E8] text-[#006B63]'
                          }`}>
                            {citizen.accountStatus || 'Active'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleCitizenStatus(citizen)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                              isSuspended
                                ? 'bg-[#07865F] text-white hover:bg-[#006B63]'
                                : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                            }`}
                          >
                            {isSuspended ? <Check className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                            <span>{isSuspended ? 'Reactivate' : 'Suspend'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RESCUERS APPROVALS */}
      {activeTab === 'rescuers' && (
        <div className="space-y-5 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-[#10192D] text-lg font-heading">
                Rescuer Applications & Verification ({rescuers.length})
              </h3>
              <p className="text-xs text-[#667085]">
                Approve or reject field rescue applicants before granting access to live dispatch grids.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRescuerModal(true)}
              className="px-4 py-2.5 bg-[#07865F] hover:bg-[#006B63] text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 self-start sm:self-auto"
            >
              <UserPlus className="w-4 h-4" /> Register New Rescuer
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rescuers.map((rescuer) => (
              <div key={rescuer.id} className="bg-white rounded-3xl p-5 border border-[#E5E9EC] shadow-2xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className="font-extrabold text-[#10192D] text-sm font-heading">{rescuer.name}</h5>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        rescuer.status === 'Approved'
                          ? 'bg-[#CFF7E8] text-[#006B63]'
                          : rescuer.status === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {rescuer.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#667085] mt-0.5">{rescuer.organization}</p>
                  </div>
                  <span className="font-mono text-[10px] text-[#667085]">#{rescuer.id}</span>
                </div>

                <div className="text-xs text-[#667085] bg-[#FAFAF8] p-3.5 rounded-2xl border border-[#E5E9EC] space-y-1">
                  <p>Phone: <strong className="text-[#10192D]">{rescuer.phone}</strong></p>
                  <p>Certificate: <strong className="font-mono text-[#07865F]">{rescuer.verifiedCertificate}</strong></p>
                  <p>Operating Zone: <strong className="text-[#10192D]">{rescuer.operatingZone}</strong></p>
                </div>

                <div className="flex gap-2 pt-1">
                  {rescuer.status !== 'Approved' && (
                    <button
                      type="button"
                      onClick={() => handleApproveRescuer(rescuer)}
                      className="flex-1 py-2.5 bg-[#07865F] hover:bg-[#006B63] text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve Rescuer
                    </button>
                  )}
                  {rescuer.status !== 'Rejected' && (
                    <button
                      type="button"
                      onClick={() => handleRejectRescuer(rescuer)}
                      className="py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ADOPTION MANAGEMENT */}
      {activeTab === 'adoptions' && <AdoptionManagement />}

      {/* TAB 6: NGO & HOSPITAL MANAGEMENT */}
      {activeTab === 'organizations' && (
        <div className="space-y-5 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E9EC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-[#10192D] text-lg font-heading">
                NGOs, Veterinary Hospitals & Rescue Centers ({organizations.length})
              </h3>
              <p className="text-xs text-[#667085]">
                Verified Bangalore partner hospitals, rescue centers, trusts, and veterinary pharmacies.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowOrgModal(true)}
              className="px-4 py-2.5 bg-[#10192D] hover:bg-[#006B63] text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Building2 className="w-4 h-4" /> Add NGO / Hospital
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
            {['All', 'Government Veterinary Hospital', 'Rescue Center', 'Pet Hospital', 'Animal Trust', 'Pharmacy'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrgFilter(type)}
                className={`px-3.5 py-2 rounded-xl shrink-0 transition-all ${
                  orgFilter === type
                    ? 'bg-[#07865F] text-white shadow-2xs'
                    : 'bg-white border border-[#E5E9EC] text-[#667085] hover:text-[#10192D]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrgs.map((org) => (
              <div key={org.id} className="bg-white rounded-3xl p-5 border border-[#E5E9EC] shadow-2xs space-y-2.5 text-xs">
                <span className="inline-block text-[10px] uppercase font-bold text-[#006B63] bg-[#D8FAF3] px-2.5 py-0.5 rounded-full">
                  {org.type}
                </span>
                <h5 className="font-extrabold text-[#10192D] text-sm font-heading">{org.name}</h5>
                <p className="text-[#667085] leading-relaxed">{org.address}</p>
                <div className="pt-2 border-t border-[#E5E9EC] flex items-center justify-between text-[#10192D]">
                  <span className="font-mono font-bold text-[#07865F]">{org.phone}</span>
                  <span className="text-[10px] font-semibold text-[#667085]">{org.operatingHours}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      <AnimatePresence>
      {selectedCaseModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10192D]/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E9EC] space-y-4 max-h-[90vh] overflow-y-auto text-xs"
          >
            <div className="flex items-start justify-between border-b border-[#E5E9EC] pb-3">
              <div>
                <span className="font-mono text-[#07865F] font-bold">#{selectedCaseModal.trackingCode}</span>
                <h4 className="font-extrabold text-[#10192D] text-base">{selectedCaseModal.animalType}</h4>
              </div>
              <button type="button" onClick={() => setSelectedCaseModal(null)} className="p-1.5 rounded-lg hover:bg-[#EFF3F7]">✕</button>
            </div>

            {selectedCaseModal.photoUrl && (
              <img src={selectedCaseModal.photoUrl} alt="Incident" className="w-full h-48 object-cover rounded-2xl bg-[#EFF3F7]" />
            )}

            <div className="space-y-2 text-[#667085]">
              <p>Location: <strong className="text-[#10192D]">{selectedCaseModal.address}</strong></p>
              <p>Urgency: <strong className="text-[#10192D]">{selectedCaseModal.urgency}</strong></p>
              <p>Stage: <strong className="text-[#07865F]">{normalizeCaseStatus(selectedCaseModal.status)}</strong></p>
              <p>Description: {selectedCaseModal.injuryDescription}</p>
              <p>Reporter: {selectedCaseModal.reporterName} ({selectedCaseModal.reporterPhone || 'N/A'})</p>
            </div>

            <div className="pt-3 border-t border-[#E5E9EC] space-y-2">
              <span className="text-[10px] font-bold uppercase text-[#667085] block">Update Rescue Stage</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {RESCUE_STATUS_STEPS.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => handleUpdateCaseStatus(selectedCaseModal.id || selectedCaseModal.trackingCode, stage)}
                    className={`py-2 px-2 rounded-xl font-bold text-[10px] border ${
                      normalizeCaseStatus(selectedCaseModal.status) === stage
                        ? 'bg-[#07865F] text-white border-[#07865F]'
                        : 'bg-[#FAFAF8] hover:bg-[#D8FAF3] text-[#10192D] border-[#E5E9EC]'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      <AnimatePresence>
      {showRescuerModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10192D]/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E5E9EC] space-y-4 text-xs"
          >
            <h4 className="font-extrabold text-[#10192D] text-base font-heading">Register Rescuer Application</h4>
            <form onSubmit={handleRegisterRescuerSubmit} className="space-y-3">
              <input type="text" required value={rescuerName} onChange={(e) => setRescuerName(e.target.value)} placeholder="Full Name *" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <input type="tel" required value={rescuerPhone} onChange={(e) => setRescuerPhone(e.target.value)} placeholder="Phone Number *" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <input type="email" value={rescuerEmail} onChange={(e) => setRescuerEmail(e.target.value)} placeholder="Email Address" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <input type="text" value={rescuerOrg} onChange={(e) => setRescuerOrg(e.target.value)} placeholder="Organization / Trust" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <input type="text" value={rescuerZone} onChange={(e) => setRescuerZone(e.target.value)} placeholder="Operating Zone" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 bg-[#07865F] text-white font-bold rounded-xl shadow">Submit Application</button>
                <button type="button" onClick={() => setShowRescuerModal(false)} className="px-4 py-2.5 bg-[#EFF3F7] rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      <AnimatePresence>
      {showOrgModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10192D]/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E5E9EC] space-y-4 text-xs"
          >
            <h4 className="font-extrabold text-[#10192D] text-base font-heading">Register NGO / Veterinary Hospital</h4>
            <form onSubmit={handleAddOrganizationSubmit} className="space-y-3">
              <input type="text" required value={newOrgName} onChange={(e) => setNewOrgName(e.target.value)} placeholder="Organization Name *" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <select value={newOrgType} onChange={(e) => setNewOrgType(e.target.value)} className="w-full p-2.5 border border-[#E5E9EC] rounded-xl font-bold text-[#10192D]">
                <option value="Government Veterinary Hospital">Government Veterinary Hospital</option>
                <option value="Rescue Center">Rescue Center (Govt & Private)</option>
                <option value="Pet Hospital">Pet Hospital / Private Clinic</option>
                <option value="Animal Trust">Animal Welfare Trust & Shelter</option>
                <option value="Pharmacy">Veterinary Pharmacy & Supplies</option>
              </select>
              <input type="text" value={newOrgContact} onChange={(e) => setNewOrgContact(e.target.value)} placeholder="Contact Person" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <input type="tel" required value={newOrgPhone} onChange={(e) => setNewOrgPhone(e.target.value)} placeholder="Emergency Phone Number *" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <input type="text" value={newOrgAddress} onChange={(e) => setNewOrgAddress(e.target.value)} placeholder="Operating Address" className="w-full p-2.5 border border-[#E5E9EC] rounded-xl" />
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 bg-[#07865F] text-white font-bold rounded-xl shadow">Save Organization</button>
                <button type="button" onClick={() => setShowOrgModal(false)} className="px-4 py-2.5 bg-[#EFF3F7] rounded-xl font-bold">Cancel</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </DashboardShell>
  );
}
