import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AdoptionProfileSection from '../Profile/AdoptionProfileSection';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Building2, 
  ShieldCheck, 
  LogOut, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  Eye,
  EyeOff,
  UserCheck,
  HeartHandshake,
  KeyRound,
  ArrowRight
} from 'lucide-react';

export default function AuthModal({ isOpen, onClose, initialTab = 'login', onNavigateToProfile }) {
  const { 
    user, 
    isAuthenticated, 
    loginWithEmail, 
    registerWithEmail, 
    loginWithDemoAccount, 
    logout, 
    isFirebaseConfigured
  } = useAuth();

  const [activeTab, setActiveTab] = useState(initialTab); // 'login' | 'register' | 'profile'
  const [selectedRole, setSelectedRole] = useState('citizen'); // 'citizen' | 'rescuer' | 'admin'

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Status & Error handling
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleResetForm = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    handleResetForm();
  };

  // Login submission
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please provide both email and password.');
      return;
    }
    handleResetForm();
    setSubmitting(true);

    try {
      await loginWithEmail(email, password, selectedRole);
      setSuccessMsg(`Welcome back! Logged in successfully.`);
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  // Registration submission
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!email || !password || !displayName) {
      setErrorMsg('Please fill in all required fields (Name, Email, Password).');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('You must agree to the AniCare Environmental Code of Ethics.');
      return;
    }

    handleResetForm();
    setSubmitting(true);

    try {
      await registerWithEmail({
        email,
        password,
        displayName,
        role: selectedRole,
        phone,
        organization
      });
      setSuccessMsg(`Account created! Welcome to AniCare, ${displayName}.`);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Preset 1-Click Demo Login
  const handleDemoPreset = (roleKey) => {
    handleResetForm();
    const demo = loginWithDemoAccount(roleKey);
    setSuccessMsg(`Logged in as Demo ${roleKey.toUpperCase()} (${demo.displayName})!`);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  const handleLogoutAction = async () => {
    await logout();
    setSuccessMsg('You have been logged out.');
    setActiveTab('login');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden text-slate-800">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 px-6 py-5 text-white flex items-center justify-between relative overflow-hidden">
          {/* Subtle Ambient light */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg font-heading tracking-tight leading-tight">
                {isAuthenticated && activeTab === 'profile' ? 'User Account Profile' : 'AniCare Portal Access'}
              </h3>
              <p className="text-[11px] text-emerald-200 font-medium">
                {isFirebaseConfigured ? '⚡ Firebase Auth Secured' : '🌿 AniCare Environmental Network'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors relative z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 animate-fade-in font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 space-y-5">

          {/* Mode Navigation Tabs */}
          {!isAuthenticated ? (
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <button
                onClick={() => handleTabChange('login')}
                className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'login'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                Sign In
              </button>

              <button
                onClick={() => handleTabChange('register')}
                className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'register'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                Create Account
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-3 rounded-2xl">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-xs font-bold text-emerald-900">Signed In Active Session</span>
              </div>
              <button
                onClick={handleLogoutAction}
                className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1 hover:underline"
              >
                <LogOut className="w-3.5 h-3.5" /> Log Out
              </button>
            </div>
          )}

          {/* --- TAB 1: LOGIN FORM --- */}
          {!isAuthenticated && activeTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              
              {/* Role Selection Segment */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Select Role & Access Scope
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'citizen', label: 'Citizen', icon: HeartHandshake },
                    { id: 'rescuer', label: 'Rescuer NGO', icon: ShieldCheck },
                    { id: 'admin', label: 'Admin', icon: User }
                  ].map((r) => {
                    const IconComp = r.icon;
                    const isSel = selectedRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedRole(r.id)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          isSel 
                            ? 'bg-emerald-900 text-white border-emerald-800 shadow-sm' 
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <IconComp className={`w-3.5 h-3.5 ${isSel ? 'text-amber-300' : 'text-emerald-700'}`} />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@anicare.org"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setErrorMsg('Reset password request sent to email.')}
                    className="text-[11px] text-emerald-800 hover:underline font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-10 py-2.5 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-gradient-to-r from-emerald-800 to-teal-900 hover:from-emerald-900 hover:to-slate-900 text-white font-extrabold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Quick Demo Autofill Helpers */}
              <div className="pt-3 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2 text-center">
                  ⚡ 1-Click Quick Demo Sign In
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoPreset('citizen')}
                    className="py-1.5 px-2 bg-slate-100 hover:bg-emerald-100 text-emerald-900 border border-slate-200 rounded-lg text-[11px] font-bold transition-all text-center"
                  >
                    Demo Citizen
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoPreset('rescuer')}
                    className="py-1.5 px-2 bg-slate-100 hover:bg-emerald-100 text-emerald-900 border border-slate-200 rounded-lg text-[11px] font-bold transition-all text-center"
                  >
                    Demo Rescuer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoPreset('admin')}
                    className="py-1.5 px-2 bg-slate-100 hover:bg-emerald-100 text-emerald-900 border border-slate-200 rounded-lg text-[11px] font-bold transition-all text-center"
                  >
                    Demo Admin
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* --- TAB 2: REGISTER FORM --- */}
          {!isAuthenticated && activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              
              {/* Account Type Choice */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('citizen')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                      selectedRole === 'citizen'
                        ? 'bg-emerald-900 text-white border-emerald-800'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <HeartHandshake className="w-3.5 h-3.5" />
                    Citizen Reporter
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('rescuer')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                      selectedRole === 'rescuer'
                        ? 'bg-emerald-900 text-white border-emerald-800'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    NGO Rescuer / Vet
                  </button>
                </div>
              </div>

              {/* Full Name Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Ananya Sen"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none"
                  />
                </div>
              </div>

              {/* Email & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ananya@example.org"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-3 py-2.5 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-3 py-2.5 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Organization (conditionally displayed or optional) */}
              {selectedRole === 'rescuer' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NGO / Organization Name</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g. Wildlife SOS / Pawsitive Care"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password (min 6 chars) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 text-sm rounded-xl pl-10 pr-10 py-2.5 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-1 accent-emerald-700 rounded"
                />
                <label htmlFor="agreeTerms" className="text-[11px] text-slate-600 leading-snug">
                  I agree to the <span className="font-semibold text-emerald-900">AniCare Environmental Protocol</span> & Code of Animal Welfare Ethics.
                </label>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-gradient-to-r from-emerald-800 to-teal-900 hover:from-emerald-900 hover:to-slate-900 text-white font-extrabold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Register New Account</span>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* --- TAB 3: USER PROFILE DETAILS CARD (when authenticated) --- */}
          {isAuthenticated && user && (
            <div className="space-y-4">
              {/* Profile Card Header */}
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4 shadow-inner">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white text-xl font-bold flex items-center justify-center shadow-lg border border-emerald-400">
                    {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-lg text-white font-heading">{user.displayName}</h4>
                    <p className="text-xs text-slate-400">{user.email}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="bg-emerald-900/90 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-700 uppercase">
                        Role: {user.role || 'Citizen'}
                      </span>
                      {user.phone && (
                        <span className="text-[11px] text-slate-300 font-mono">
                          {user.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Organization</span>
                    <span className="text-slate-200 font-medium truncate block">{user.organization || 'General Public'}</span>
                  </div>

                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Rescuer Status</span>
                    <span className="text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {user.rescuerStatus || 'Approved'}
                    </span>
                  </div>
                </div>
              </div>


              {/* Open Full Dedicated Profile & Rewards Button */}
              {onNavigateToProfile && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToProfile();
                  }}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-800 to-teal-900 hover:from-emerald-900 hover:to-slate-900 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all transform active:scale-95"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Open Full Profile & XP Rewards Store →</span>
                </button>
              )}

              {/* Adoption History & Enquiries Section */}
              <AdoptionProfileSection />

              {/* Close & Logout buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Close Window
                </button>

                <button
                  type="button"
                  onClick={handleLogoutAction}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
