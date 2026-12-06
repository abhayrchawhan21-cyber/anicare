import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { EASE_SMOOTH, StaggerContainer, StaggerItem } from '../Motion/MotionPrimitives';
import { 
  HeartHandshake, 
  User, 
  ShieldCheck, 
  KeyRound, 
  ArrowRight, 
  ArrowLeft,
  Mail, 
  Lock, 
  Phone, 
  Building2, 
  MapPin, 
  Briefcase, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  Info,
  Heart
} from 'lucide-react';

export default function WelcomeRoleScreen({ onLoginSuccess, onBackToHome }) {
  const { 
    loginWithEmail, 
    registerWithEmail, 
    loginWithDemoAccount, 
    sendPasswordReset 
  } = useAuth();

  // Active Screen View: 'selection' | 'citizen' | 'rescuer' | 'admin'
  const [selectedRole, setSelectedRole] = useState('selection');

  // Sub-tabs for forms: 'login' | 'register'
  const [authTab, setAuthTab] = useState('login');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [address, setAddress] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [experience, setExperience] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState('');

  // Clear inputs when switching roles/views
  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setAuthTab('login');
    setErrorMessage('');
    setSuccessMessage('');
    setForgotPasswordNotice('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setDisplayName('');
    setPhone('');
    setOrganization('');
    setAddress('');
    setServiceArea('');
    setExperience('');
  };

  const handleBackToSelection = () => {
    setSelectedRole('selection');
    setErrorMessage('');
    setSuccessMessage('');
    setForgotPasswordNotice('');
  };

  // Submit Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const loggedUser = await loginWithEmail(email, password, selectedRole);
      setSuccessMessage(`Welcome back, ${loggedUser.displayName}! Authenticating session...`);
      setTimeout(() => {
        if (onLoginSuccess) onLoginSuccess(loggedUser.role);
      }, 500);
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Submit Registration / Application
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!displayName.trim() || !email.trim() || !password) {
      setErrorMessage('Please complete all required fields (Name, Email, Password).');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please check and retype.');
      return;
    }

    setIsLoading(true);
    try {
      const newUser = await registerWithEmail({
        email,
        password,
        displayName,
        role: selectedRole,
        phone,
        organization,
        address,
        serviceArea,
        experience
      });

      if (selectedRole === 'rescuer') {
        setSuccessMessage('🎉 Rescuer Application submitted successfully! Your account status is Pending administrative verification.');
      } else {
        setSuccessMessage('🎉 Account created successfully! Welcome to AniCare.');
      }

      setTimeout(() => {
        if (onLoginSuccess) onLoginSuccess(newUser.role);
      }, 700);
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick 1-Click Demo Logins
  const handleQuickDemo = (roleKey) => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const demoUser = loginWithDemoAccount(roleKey);
      setSuccessMessage(`Signed in as ${demoUser.displayName} (${demoUser.role.toUpperCase()})`);
      setTimeout(() => {
        if (onLoginSuccess) onLoginSuccess(demoUser.role);
      }, 400);
    } catch (err) {
      setErrorMessage('Failed to sign in with demo account.');
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot Password handler
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMessage('Please enter your email address in the field above to receive reset instructions.');
      return;
    }
    setErrorMessage('');
    try {
      await sendPasswordReset(email);
      setForgotPasswordNotice(`Password reset instructions have been dispatched to ${email}.`);
    } catch (err) {
      setErrorMessage(err.message || 'Could not send password reset email.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col justify-between selection:bg-[#CFF7E8] selection:text-[#10192D]">
      
      {/* Top Brand Bar */}
      <header className="border-b border-[#E5E9EC] glass-surface sticky top-0 z-20">
        <div className="container mx-auto px-4 py-3.5 flex items-center justify-between">
          <div
            onClick={() => onBackToHome && onBackToHome()}
            className={`flex items-center gap-3 ${onBackToHome ? 'cursor-pointer group' : ''}`}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#07865F] to-[#006B63] flex items-center justify-center text-white shadow-md shadow-[#07865F]/20 group-hover:scale-105 transition-transform">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-[#10192D] font-heading">AniCare</span>
                <span className="bg-[#CFF7E8] text-[#006B63] font-bold text-[10px] px-2 py-0.5 rounded-full border border-[#07865F]/20">
                  AI Dispatch
                </span>
              </div>
              <p className="text-[11px] text-[#667085] font-medium">
                Locate • Report • Rescue
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {onBackToHome && (
              <button
                type="button"
                onClick={onBackToHome}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFF3F7] border border-[#E5E9EC] text-xs font-bold text-[#10192D] transition-colors shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#07865F]" />
                <span>Back to Landing Page</span>
              </button>
            )}
            <span className="text-xs font-semibold text-[#006B63] bg-[#D8FAF3]/60 border border-[#07865F]/20 px-3 py-1 rounded-full hidden sm:inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#07865F] animate-ping"></span>
              Emergency Dispatch Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12 flex flex-col items-center justify-center max-w-5xl">
        <AnimatePresence mode="wait">
          {/* ============================================================== */}
          {/* 1. FIRST SCREEN: CHOOSE YOUR LOGIN ROLE                        */}
          {/* ============================================================== */}
          {selectedRole === 'selection' && (
            <motion.div
              key="role-selection"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EASE_SMOOTH }}
              className="w-full space-y-10"
            >
              {/* Header / Intro */}
              <div className="text-center space-y-3 max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D8FAF3] text-[#006B63] text-xs font-extrabold tracking-wide uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Urban Wildlife Safeguard & Emergency Care
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-[#10192D] font-heading tracking-tight">
                  Welcome to AniCare
                </h1>
                <p className="text-base md:text-lg text-[#667085] font-medium">
                  Choose how you want to continue.
                </p>
                <p className="text-xs text-[#667085]">
                  Tagline: <span className="font-bold text-[#07865F]">Locate. Report. Rescue.</span>
                </p>
              </div>

              {/* Three Large Attractive Role Cards */}
              <StaggerContainer immediate={true} className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pt-2">
                
                {/* CARD 1: LOGIN AS CITIZEN */}
                <StaggerItem>
                  <motion.div 
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                    onClick={() => handleSelectRole('citizen')}
                    className="bg-white rounded-3xl p-7 border border-[#E5E9EC] hover:border-[#07865F] shadow-sm hover:shadow-xl transition-shadow cursor-pointer flex flex-col justify-between group relative overflow-hidden h-full"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#D8FAF3]/60 rounded-bl-full -z-0 transition-transform group-hover:scale-125"></div>
                    
                    <div className="space-y-5 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-[#CFF7E8] text-[#07865F] flex items-center justify-center font-bold text-2xl group-hover:bg-gradient-to-br group-hover:from-[#07865F] group-hover:to-[#006B63] group-hover:text-white transition-all shadow-sm">
                        <User className="w-7 h-7" />
                      </div>

                      <div>
                        <span className="text-[10px] uppercase tracking-widest font-extrabold text-[#006B63] bg-[#D8FAF3] px-2.5 py-0.5 rounded-full">
                          Community & Adoptions
                        </span>
                        <h2 className="text-2xl font-extrabold text-[#10192D] font-heading mt-2.5">
                          Login as Citizen
                        </h2>
                        <p className="text-xs text-[#667085] leading-relaxed mt-2">
                          Report injured animals, explore adoption listings, and track your reports.
                        </p>
                      </div>

                      <ul className="space-y-2 text-xs text-[#667085] pt-3 border-t border-[#E5E9EC]">
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#07865F]"></span>
                          Report street animals using GPS
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#07865F]"></span>
                          Browse and adopt rescued animals
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#07865F]"></span>
                          Submit and track adoption enquiries
                        </li>
                      </ul>
                    </div>

                    <div className="pt-6 relative z-10">
                      <button
                        type="button"
                        className="w-full py-3.5 px-4 bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white font-bold text-sm rounded-2xl shadow-md shadow-[#07865F]/20 group-hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <span>Continue as Citizen</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </motion.div>
                </StaggerItem>

                {/* CARD 2: LOGIN AS RESCUER */}
                <StaggerItem>
                  <motion.div 
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                    onClick={() => handleSelectRole('rescuer')}
                    className="bg-white rounded-3xl p-7 border border-[#E5E9EC] hover:border-[#006B63] shadow-sm hover:shadow-xl transition-shadow cursor-pointer flex flex-col justify-between group relative overflow-hidden h-full"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#CFF7E8]/60 rounded-bl-full -z-0 transition-transform group-hover:scale-125"></div>
                    
                    <div className="space-y-5 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-[#D8FAF3] text-[#006B63] flex items-center justify-center font-bold text-2xl group-hover:bg-gradient-to-br group-hover:from-[#006B63] group-hover:to-[#10192D] group-hover:text-white transition-all shadow-sm">
                        <ShieldCheck className="w-7 h-7" />
                      </div>

                      <div>
                        <span className="text-[10px] uppercase tracking-widest font-extrabold text-[#006B63] bg-[#CFF7E8] px-2.5 py-0.5 rounded-full">
                          Emergency Responders
                        </span>
                        <h2 className="text-2xl font-extrabold text-[#10192D] font-heading mt-2.5">
                          Login as Rescuer
                        </h2>
                        <p className="text-xs text-[#667085] leading-relaxed mt-2">
                          View reported injured animals, accept rescue cases, and update rescue progress.
                        </p>
                      </div>

                      <ul className="space-y-2 text-xs text-[#667085] pt-3 border-t border-[#E5E9EC]">
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#006B63]"></span>
                          Real-time distance-based dispatch
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#006B63]"></span>
                          Accept and manage active rescues
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#006B63]"></span>
                          Update medical and ambulance statuses
                        </li>
                      </ul>
                    </div>

                    <div className="pt-6 relative z-10">
                      <button
                        type="button"
                        className="w-full py-3.5 px-4 bg-gradient-to-r from-[#006B63] to-[#10192D] hover:opacity-95 text-white font-bold text-sm rounded-2xl shadow-md shadow-[#006B63]/20 group-hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <span>Continue as Rescuer</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </motion.div>
                </StaggerItem>

                {/* CARD 3: LOGIN AS ADMIN */}
                <StaggerItem>
                  <motion.div 
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                    onClick={() => handleSelectRole('admin')}
                    className="bg-white rounded-3xl p-7 border border-[#E5E9EC] hover:border-[#10192D] shadow-sm hover:shadow-xl transition-shadow cursor-pointer flex flex-col justify-between group relative overflow-hidden h-full"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#EFF3F7] rounded-bl-full -z-0 transition-transform group-hover:scale-125"></div>
                    
                    <div className="space-y-5 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-[#EFF3F7] text-[#10192D] flex items-center justify-center font-bold text-2xl group-hover:bg-[#10192D] group-hover:text-white transition-all shadow-sm">
                        <KeyRound className="w-7 h-7" />
                      </div>

                      <div>
                        <span className="text-[10px] uppercase tracking-widest font-extrabold text-[#10192D] bg-[#EFF3F7] px-2.5 py-0.5 rounded-full">
                          Governance & Analytics
                        </span>
                        <h2 className="text-2xl font-extrabold text-[#10192D] font-heading mt-2.5">
                          Login as Admin
                        </h2>
                        <p className="text-xs text-[#667085] leading-relaxed mt-2">
                          Manage users, rescue reports, adoption listings, and application activities.
                        </p>
                      </div>

                      <ul className="space-y-2 text-xs text-[#667085] pt-3 border-t border-[#E5E9EC]">
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10192D]"></span>
                          Comprehensive analytics dashboard
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10192D]"></span>
                          Approve or reject rescuer registrations
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10192D]"></span>
                          Adoption moderation and NGO controls
                        </li>
                      </ul>
                    </div>

                    <div className="pt-6 relative z-10">
                      <button
                        type="button"
                        className="w-full py-3.5 px-4 bg-gradient-to-r from-[#10192D] to-[#1e293b] hover:opacity-95 text-white font-bold text-sm rounded-2xl shadow-md shadow-[#10192D]/20 group-hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <span>Admin Login</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </motion.div>
                </StaggerItem>

              </StaggerContainer>

            {/* Quick Demo Fast-Track Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs max-w-2xl mx-auto text-center space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                ⚡ Instant Testing Access (1-Click Demo Logins)
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('citizen')}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition-colors"
                >
                  Citizen (Aarav)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('rescuer')}
                  className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold rounded-xl border border-teal-200 transition-colors"
                >
                  Rescuer (Priya - Approved)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('rescuer_pending')}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 transition-colors"
                >
                  Rescuer (Rahul - Pending)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 transition-colors"
                >
                  Administrator
                </button>
              </div>
            </div>
            </motion.div>
          )}

        {/* ============================================================== */}
        {/* 2. CITIZEN AUTHENTICATION SCREEN                                */}
        {/* ============================================================== */}
        {selectedRole === 'citizen' && (
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6 animate-fade-in">
            {/* Back to Role Selection */}
            <button
              type="button"
              onClick={handleBackToSelection}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Choose different role</span>
            </button>

            {/* Header */}
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-2 font-bold shadow-xs">
                <User className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 font-heading">
                {authTab === 'login' ? 'Citizen Sign In' : 'Create Citizen Account'}
              </h2>
              <p className="text-xs text-slate-500">
                {authTab === 'login' 
                  ? 'Access animal reporting, adoption portal, and case tracker.' 
                  : 'Join AniCare to help rescue animals and explore adoptions.'}
              </p>
            </div>

            {/* Tab Switcher: Login / Register */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => { setAuthTab('login'); setErrorMessage(''); setSuccessMessage(''); }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  authTab === 'login' 
                    ? 'bg-white text-emerald-800 shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setErrorMessage(''); setSuccessMessage(''); }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  authTab === 'register' 
                    ? 'bg-white text-emerald-800 shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error & Feedback alerts */}
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {forgotPasswordNotice && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{forgotPasswordNotice}</span>
              </div>
            )}

            {/* FORM 1: CITIZEN LOGIN */}
            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="citizen@anicare.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-bold text-emerald-700 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Continue as Citizen'}
                </button>

                {/* 1-Click Demo Login */}
                <button
                  type="button"
                  onClick={() => handleQuickDemo('citizen')}
                  className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>⚡ 1-Click Demo Citizen (Aarav Sharma)</span>
                </button>
              </form>
            ) : (
              /* FORM 2: CITIZEN REGISTRATION */
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Aarav Sharma"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Password (min 6 characters) *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Citizen Account'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 3. RESCUER AUTHENTICATION SCREEN                               */}
        {/* ============================================================== */}
        {selectedRole === 'rescuer' && (
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6 animate-fade-in">
            {/* Back to Role Selection */}
            <button
              type="button"
              onClick={handleBackToSelection}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-700 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Choose different role</span>
            </button>

            {/* Header */}
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center mx-auto mb-2 font-bold shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 font-heading">
                {authTab === 'login' ? 'Rescuer Sign In' : 'Rescuer Application & Registration'}
              </h2>
              <p className="text-xs text-slate-500">
                {authTab === 'login' 
                  ? 'Sign in to access your assigned rescues, GPS map, and case workflow.' 
                  : 'Join the certified AniCare emergency dispatch network.'}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => { setAuthTab('login'); setErrorMessage(''); setSuccessMessage(''); }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  authTab === 'login' 
                    ? 'bg-white text-teal-800 shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Rescuer Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setErrorMessage(''); setSuccessMessage(''); }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  authTab === 'register' 
                    ? 'bg-white text-teal-800 shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Apply as Rescuer
              </button>
            </div>

            {/* Error & Feedback alerts */}
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {forgotPasswordNotice && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{forgotPasswordNotice}</span>
              </div>
            )}

            {/* FORM 1: RESCUER LOGIN */}
            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Rescuer Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="priya@pawsitivecare.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-bold text-teal-700 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800">
                  <span className="font-bold">⚠️ Notice:</span> Only administrator-approved rescuer accounts can accept cases. Pending applications will see their verification status upon signing in.
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Continue as Rescuer'}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('rescuer')}
                    className="py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs rounded-xl border border-teal-200 transition-colors"
                  >
                    ⚡ Approved: Priya Varma
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('rescuer_pending')}
                    className="py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-xl border border-amber-200 transition-colors"
                  >
                    ⏳ Pending: Rahul Verma
                  </button>
                </div>
              </form>
            ) : (
              /* FORM 2: RESCUER REGISTRATION / APPLICATION */
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Priya Varma"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 91234 56789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="rescuer@organization.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Organization / NGO (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Pawsitive Care NGO"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Service Area / Operating Zone *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. South Delhi, Noida Sector 18"
                      value={serviceArea}
                      onChange={(e) => setServiceArea(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Base Address / Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hauz Khas, New Delhi"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Experience & Qualifications</label>
                  <textarea
                    rows="2"
                    placeholder="Details on animal rescue experience, first aid knowledge, or vehicle access..."
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Password *</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Confirm Password *</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 leading-relaxed">
                  <span className="font-bold">⏳ Verification Policy:</span> New rescuer accounts remain <strong>Pending</strong> until vetted and approved by an administrator to safeguard animal welfare protocols.
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Rescuer Application'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 4. ADMIN AUTHENTICATION SCREEN                                 */}
        {/* ============================================================== */}
        {selectedRole === 'admin' && (
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6 animate-fade-in">
            {/* Back to Role Selection */}
            <button
              type="button"
              onClick={handleBackToSelection}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Choose different role</span>
            </button>

            {/* Header */}
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-2 font-bold shadow-md shadow-slate-900/20">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 font-heading">
                Admin Portal Login
              </h2>
              <p className="text-xs text-slate-500">
                Authorized governance access for AniCare system controllers.
              </p>
            </div>

            {/* Security Badge */}
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs font-bold text-slate-700 flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Encrypted Role-Based Administrator Verification</span>
            </div>

            {/* Error & Feedback alerts */}
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {forgotPasswordNotice && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{forgotPasswordNotice}</span>
              </div>
            )}

            {/* ADMIN LOGIN FORM */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Administrator Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="admin@anicare.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">Administrator Password</label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] font-bold text-slate-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Secure Admin Login'}
              </button>

              {/* 1-Click Demo Admin Login */}
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition-colors flex items-center justify-center gap-1.5"
              >
                <span>⚡ 1-Click Demo Administrator (Control Center)</span>
              </button>

              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Public registration is disabled for administrators. Accounts are provisioned directly by the AniCare IT Governance Board.
              </p>
            </form>
          </div>
        )}
        </AnimatePresence>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/60 py-4 text-center text-xs text-slate-400">
        <p>© 2026 AniCare Urban Emergency Network • AI-Powered Animal Protection & Rescue Dispatch</p>
      </footer>
    </div>
  );
}

