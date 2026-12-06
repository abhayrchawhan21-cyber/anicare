import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HeartHandshake, 
  ShieldCheck, 
  User, 
  PlusCircle, 
  Search, 
  Menu, 
  X,
  Database,
  LogIn,
  LogOut,
  ChevronDown,
  MapPin,
  Sparkles,
  KeyRound,
  Compass,
  Building2,
  Trophy
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onOpenReportModal, onOpenAuthModal }) {
  const { user, isAuthenticated, logout, isFirebaseConfigured } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const handleSignOut = () => {
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    logout();
  };

  const userRole = user?.role || 'citizen';

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs">
      {/* Top emergency awareness strip */}
      <div className="bg-emerald-900 text-emerald-100 text-xs py-1.5 px-4 flex justify-between items-center font-medium">
        <div className="flex items-center gap-2 container mx-auto">
          <span className="inline-flex items-center gap-1 bg-emerald-700/80 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            AniCare Network
          </span>
          <span className="hidden md:inline text-emerald-200">
            🌿 Urban Animal Welfare & Emergency Dispatch Network • Delhi NCR Grid
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-200 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-700/50">
            <Database className="w-3 h-3 text-emerald-400" />
            {isFirebaseConfigured ? 'Firebase Live Sync' : 'Interactive Demo Mode'}
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => {
            if (userRole === 'admin') handleTabClick('admin');
            else if (userRole === 'rescuer') handleTabClick('rescuer');
            else handleTabClick('home');
          }}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-slate-900 font-heading">AniCare</span>
              <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-1.5 py-0.5 rounded border border-emerald-200">
                AI Dispatch
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium tracking-wide">
              Locate • Report • Rescue
            </p>
          </div>
        </div>

        {/* Center Navigation Links - Desktop (Single, Clean Bar with Only ONE Admin Portal) */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80">
          <button
            onClick={() => handleTabClick('home')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'home' 
                ? 'bg-white text-emerald-800 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Home
          </button>

          <button
            onClick={() => handleTabClick('adopt')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'adopt' 
                ? 'bg-white text-emerald-800 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" /> 
            <span>Adopt</span>
          </button>

          <button
            onClick={() => handleTabClick('directory')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'directory' 
                ? 'bg-white text-emerald-800 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-emerald-600" /> 
            <span>Hospitals & Rescue</span>
          </button>

          <button
            onClick={() => handleTabClick('leaderboard')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'leaderboard' 
                ? 'bg-white text-emerald-800 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> 
            <span>Leaderboard</span>
          </button>
          
          <button
            onClick={() => handleTabClick('tracker')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'tracker' 
                ? 'bg-white text-emerald-800 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-emerald-600" /> 
            <span>Track Rescue</span>
          </button>

          <button
            onClick={() => handleTabClick('profile')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'profile' 
                ? 'bg-white text-emerald-800 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <User className="w-3.5 h-3.5 text-emerald-600" /> 
            <span>Profile</span>
          </button>

          {/* Rescuer Grid (only for registered rescuers) */}
          {userRole === 'rescuer' && (
            <button
              onClick={() => handleTabClick('rescuer')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'rescuer' 
                  ? 'bg-white text-teal-800 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> 
              <span>Rescuer Grid</span>
            </button>
          )}

          {/* Admin Portal (Only visible when logged in as Admin) */}
          {userRole === 'admin' && (
            <button
              onClick={() => handleTabClick('admin')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'admin' 
                  ? 'bg-slate-900 text-white shadow-xs' 
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-200/60'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-emerald-400" /> 
              <span>Admin Portal</span>
            </button>
          )}
        </div>

        {/* Right Section: Role Status Badge & Profile Dropdown */}
        <div className="hidden md:flex items-center gap-3">
          
          {/* Rescuer Status Indicator */}
          {userRole === 'rescuer' && (
            <span className={`px-2.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border ${
              user?.rescuerStatus === 'Approved'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse'
            }`}>
              <span className={`w-2 h-2 rounded-full ${user?.rescuerStatus === 'Approved' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              <span>{user?.rescuerStatus === 'Approved' ? 'Verified Rescuer' : 'Pending Verification'}</span>
            </span>
          )}

          {/* Admin Indicator */}
          {userRole === 'admin' && (
            <span className="px-2.5 py-1 rounded-xl text-xs font-extrabold bg-slate-900 text-white border border-slate-700 flex items-center gap-1.5 shadow-xs">
              <KeyRound className="w-3 h-3 text-emerald-400" />
              <span>Control Center</span>
            </span>
          )}

          {/* Citizen Emergency Report CTA */}
          {userRole === 'citizen' && (
            <button
              onClick={onOpenReportModal}
              className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-emerald-700 hover:from-red-700 hover:to-emerald-800 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 group transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform" />
              <span>Report Injured Animal</span>
            </button>
          )}

          {/* Authenticated User Account Dropdown */}
          {isAuthenticated && user && (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 pl-2 pr-3 py-1.5 rounded-2xl transition-all text-left"
              >
                <div className={`w-7 h-7 rounded-xl text-white text-xs font-black flex items-center justify-center shadow-xs ${
                  userRole === 'admin' 
                    ? 'bg-slate-900' 
                    : userRole === 'rescuer' 
                      ? 'bg-teal-700' 
                      : 'bg-emerald-700'
                }`}>
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="max-w-[120px] leading-tight">
                  <span className="block text-xs font-bold text-slate-800 truncate">{user.displayName}</span>
                  <span className="block text-[10px] text-slate-500 font-semibold capitalize">{userRole}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 animate-fade-in"
                  onMouseLeave={() => setProfileDropdownOpen(false)}
                >
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{user.displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-[10px] bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-md capitalize">
                        Role: {userRole}
                      </span>
                      {userRole === 'rescuer' && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${user.rescuerStatus === 'Approved' ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800'}`}>
                          {user.rescuerStatus || 'Approved'}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-slate-100 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out (Switch Role)</span>
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Drawer (Strictly Role-Scoped, No Role Toggles) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-4 shadow-xl animate-fade-in">
          {isAuthenticated && user && (
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-800 text-white font-bold flex items-center justify-center text-xs">
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <span className="block text-xs font-extrabold text-slate-900">{user.displayName}</span>
                  <span className="block text-[10px] text-slate-500 font-semibold capitalize">Role: {userRole}</span>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="text-xs font-bold text-red-600 bg-white border border-red-200 px-2.5 py-1 rounded-lg"
              >
                Log Out
              </button>
            </div>
          )}

          {/* Navigation Items (Single Admin Portal) */}
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => handleTabClick('home')}
              className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              Home & Reporting
            </button>
            <button
              onClick={() => handleTabClick('adopt')}
              className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 flex items-center justify-between"
            >
              <span>🐾 Animal Adoption</span>
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Explore</span>
            </button>
            <button
              onClick={() => handleTabClick('directory')}
              className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 flex items-center justify-between"
            >
              <span>🏥 Hospitals & Rescue Centers</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">24x7</span>
            </button>
            <button
              onClick={() => handleTabClick('leaderboard')}
              className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 flex items-center justify-between"
            >
              <span>🏆 Leaderboard & Ranks</span>
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">Top 10</span>
            </button>
            <button
              onClick={() => handleTabClick('tracker')}
              className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              🔍 Track Case Status
            </button>
            <button
              onClick={() => handleTabClick('profile')}
              className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 flex items-center justify-between"
            >
              <span>👤 {userRole === 'rescuer' ? 'Rescuer Profile & Rewards' : 'Citizen Profile & Rewards'}</span>
              <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">XP Store</span>
            </button>
            {userRole === 'rescuer' && (
              <button
                onClick={() => handleTabClick('rescuer')}
                className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-800"
              >
                🚑 Rescuer Emergency Grid
              </button>
            )}
            {userRole === 'admin' && (
              <button
                onClick={() => handleTabClick('admin')}
                className="text-left px-3 py-2 rounded-xl text-sm font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 flex items-center justify-between"
              >
                <span>⚙️ Admin Portal</span>
                <span className="text-[10px] bg-slate-200 text-slate-800 font-bold px-2 py-0.5 rounded">Dashboard</span>
              </button>
            )}
          </div>

          {userRole === 'citizen' && (
            <button
              onClick={() => { onOpenReportModal(); setMobileMenuOpen(false); }}
              className="w-full py-3 bg-red-600 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Report Injured Animal Now
            </button>
          )}

          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={handleSignOut}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              <span>Log Out & Return to Welcome Screen</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
