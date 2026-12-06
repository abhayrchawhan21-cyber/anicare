import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { EASE_SMOOTH } from './components/Motion/MotionPrimitives';
import LandingPage from './components/Landing/LandingPage';
import WelcomeRoleScreen from './components/Auth/WelcomeRoleScreen';
import DashboardShell from './components/Navigation/DashboardShell';
import { CitizenOverview, CitizenMyReports } from './components/Citizen/CitizenDashboardViews';
import ReportModal from './components/Citizen/ReportModal';
import CaseTracker from './components/Citizen/CaseTracker';
import RescuerDashboard from './components/Rescuer/RescuerDashboard';
import RescuerPendingView from './components/Rescuer/RescuerPendingView';
import AdoptionHome from './components/Adoption/AdoptionHome';
import AdoptionProfileSection from './components/Profile/AdoptionProfileSection';
import CareNetworkDirectory from './components/Directory/CareNetworkDirectory';
import Leaderboard from './components/Leaderboard/Leaderboard';
import UserProfileView from './components/Profile/UserProfileView';
import AdminDashboard from './components/Admin/AdminDashboard';
import BottomNavbar from './components/Navigation/BottomNavbar';
import AuthModal from './components/Auth/AuthModal';
import {
  LayoutDashboard,
  FileText,
  Search,
  HeartHandshake,
  MessageSquareHeart,
  Building2,
  Trophy,
  User,
  HeartHandshake as BrandIcon
} from 'lucide-react';

function AppContent() {
  const { user, isAuthenticated, loading } = useAuth();
  const { toast } = useToast();

  // Unauthenticated view: 'landing' (modern public homepage) | 'login' (3-card Role Selection screen)
  const [unauthView, setUnauthView] = useState('landing');

  // Citizen active view inside DashboardShell
  const [citizenTab, setCitizenTab] = useState('home'); // 'home' | 'my-reports' | 'tracker' | 'adopt' | 'enquiries' | 'directory' | 'leaderboard' | 'profile'
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState('profile');
  const [trackingSearchCode, setTrackingSearchCode] = useState('');

  // Dynamic XP sync for top bar badge
  const [userXP, setUserXP] = useState(() => {
    try {
      return parseInt(localStorage.getItem('anicare_user_xp') || '120', 10);
    } catch (e) {
      return 120;
    }
  });

  useEffect(() => {
    const syncXP = () => {
      try {
        setUserXP(parseInt(localStorage.getItem('anicare_user_xp') || '120', 10));
      } catch (e) {}
    };
    window.addEventListener('storage', syncXP);
    const interval = setInterval(syncXP, 2000);
    return () => {
      window.removeEventListener('storage', syncXP);
      clearInterval(interval);
    };
  }, []);

  // Reset to Citizen Home when logging in as citizen
  useEffect(() => {
    if (user?.role === 'citizen') {
      setCitizenTab('home');
    }
  }, [user?.role]);

  const handleOpenReportModal = () => {
    setIsReportModalOpen(true);
  };

  const handleSuccessReport = (newReport) => {
    setTrackingSearchCode(newReport.trackingCode);
    toast.success(`Emergency report #${newReport.trackingCode} submitted! Rescuers notified.`);
  };

  const handleInspectCase = (trackingCode) => {
    setTrackingSearchCode(trackingCode || '');
    setCitizenTab('tracker');
  };

  const citizenNavItems = [
    { id: 'home', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-reports', label: 'My Reports', icon: FileText },
    { id: 'tracker', label: 'Track Rescue', icon: Search },
    { id: 'adopt', label: 'Adoption Listings', icon: HeartHandshake },
    { id: 'enquiries', label: 'Adoption Enquiries', icon: MessageSquareHeart },
    { id: 'directory', label: 'Hospitals & Rescues', icon: Building2 },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'profile', label: 'Profile & XP Store', icon: User }
  ];

  const routeKey = loading
    ? 'loading'
    : !isAuthenticated || !user
      ? `unauth-${unauthView}`
      : user.role === 'admin'
        ? 'admin'
        : user.role === 'rescuer'
          ? (user.rescuerStatus === 'Pending' ? 'rescuer-pending' : 'rescuer')
          : 'citizen';

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <motion.div
          key="loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          className="min-h-screen bg-[#FAFAF8] flex items-center justify-center"
        >
          <div className="flex flex-col items-center gap-4">
            <div className="relative flex items-center justify-center">
              <motion.span
                animate={{ scale: [1, 1.35, 1], opacity: [0.4, 0, 0.4] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-2xl bg-[#07865F]/25"
              />
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#07865F] to-[#006B63] flex items-center justify-center text-white shadow-xl"
              >
                <BrandIcon className="w-7 h-7" />
              </motion.div>
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-black font-heading text-[#10192D] tracking-tight">AniCare</p>
              <span className="text-xs font-bold text-[#667085] block">Initializing AniCare Network...</span>
            </div>
          </div>
        </motion.div>
      ) : !isAuthenticated || !user ? (
        <motion.div
          key={routeKey}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: EASE_SMOOTH }}
        >
          {unauthView === 'landing' ? (
            <LandingPage
              onNavigateToLogin={() => setUnauthView('login')}
              onOpenReportModal={handleOpenReportModal}
            />
          ) : (
            <WelcomeRoleScreen
              onBackToHome={() => setUnauthView('landing')}
              onLoginSuccess={(role) => {
                if (role === 'citizen') setCitizenTab('home');
              }}
            />
          )}

          <ReportModal
            isOpen={isReportModalOpen}
            onClose={() => setIsReportModalOpen(false)}
            onSuccessReport={handleSuccessReport}
          />
        </motion.div>
      ) : user.role === 'admin' ? (
        <motion.div
          key="admin"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: EASE_SMOOTH }}
        >
          <AdminDashboard />
        </motion.div>
      ) : user.role === 'rescuer' ? (
        <motion.div
          key={routeKey}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: EASE_SMOOTH }}
        >
          {user.rescuerStatus === 'Pending' ? <RescuerPendingView /> : <RescuerDashboard />}
        </motion.div>
      ) : (
        <motion.div
          key="citizen"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: EASE_SMOOTH }}
        >
          <DashboardShell
            navItems={citizenNavItems}
            activeTab={citizenTab}
            onSelectTab={setCitizenTab}
            onOpenReportModal={handleOpenReportModal}
            roleLabel="Citizen Safeguard"
            roleBadgeColor="bg-[#CFF7E8] text-[#006B63]"
            showXpBadge={true}
            userXP={userXP}
          >
            {citizenTab === 'home' && (
              <CitizenOverview
                onOpenReportModal={handleOpenReportModal}
                onNavigate={setCitizenTab}
                onInspectCase={handleInspectCase}
              />
            )}

            {citizenTab === 'my-reports' && (
              <CitizenMyReports
                onOpenReportModal={handleOpenReportModal}
                onInspectCase={handleInspectCase}
              />
            )}

            {citizenTab === 'tracker' && (
              <CaseTracker initialSearchCode={trackingSearchCode} />
            )}

            {citizenTab === 'adopt' && (
              <AdoptionHome onOpenReportModal={handleOpenReportModal} />
            )}

            {citizenTab === 'enquiries' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E9EC] shadow-2xs space-y-4">
                <div>
                  <h2 className="text-2xl font-black font-heading text-[#10192D]">
                    Adoption Enquiries & Listed Animals
                  </h2>
                  <p className="text-xs text-[#667085] mt-1">
                    Track enquiries you sent to caregivers and manage enquiries received on your listed animals.
                  </p>
                </div>
                <AdoptionProfileSection />
              </div>
            )}

            {citizenTab === 'directory' && (
              <CareNetworkDirectory
                onOpenReportModal={handleOpenReportModal}
                onNavigateToAdopt={() => setCitizenTab('adopt')}
              />
            )}

            {citizenTab === 'leaderboard' && (
              <Leaderboard onBack={() => setCitizenTab('home')} />
            )}

            {citizenTab === 'profile' && (
              <UserProfileView
                onBack={() => setCitizenTab('home')}
                onNavigateToDirectory={() => setCitizenTab('directory')}
                onNavigateToAdopt={() => setCitizenTab('adopt')}
              />
            )}
          </DashboardShell>

          <ReportModal
            isOpen={isReportModalOpen}
            onClose={() => setIsReportModalOpen(false)}
            onSuccessReport={handleSuccessReport}
          />

          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            initialTab={authModalInitialTab}
            onNavigateToProfile={() => setCitizenTab('profile')}
          />

          <BottomNavbar
            activeTab={citizenTab}
            setActiveTab={setCitizenTab}
            onOpenReportModal={handleOpenReportModal}
            onOpenAuthModal={(tab) => {
              setAuthModalInitialTab(tab || 'profile');
              setIsAuthModalOpen(true);
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
