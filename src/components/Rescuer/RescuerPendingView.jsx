import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { EASE_SMOOTH } from '../Motion/MotionPrimitives';
import { 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  RefreshCw, 
  LogOut, 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Award,
  Sparkles,
  AlertCircle
} from 'lucide-react';

export default function RescuerPendingView() {
  const { user, toggleRescuerApprovalState, logout } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 700);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_SMOOTH }}
      className="max-w-3xl mx-auto py-8 px-4 space-y-6"
    >
      {/* Pending Banner Card */}
      <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-100 text-xs font-bold border border-white/20">
              <Clock className="w-4 h-4 animate-spin" />
              <span>Administrative Verification Pending</span>
            </div>
            
            <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">
              Rescuer Application Under Review
            </h1>
            
            <p className="text-xs md:text-sm text-amber-100 max-w-xl leading-relaxed">
              Thank you for applying to be an AniCare Emergency Rescuer, <strong>{user?.displayName}</strong>. 
              Our governance team is currently verifying your profile and credentials.
            </p>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 text-white shadow-inner">
            <ShieldAlert className="w-9 h-9" />
          </div>
        </div>
      </div>

      {/* Step Progression Card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-base font-extrabold text-slate-900 font-heading">
          Verification Roadmap
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1 */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 1: Submitted</span>
            </div>
            <p className="text-[11px] text-emerald-900 font-medium">
              Profile details and service zone captured in the database.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-2 relative">
            <div className="flex items-center gap-2 text-amber-900 text-xs font-bold">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
              <span>Step 2: Admin Review</span>
            </div>
            <p className="text-[11px] text-amber-900 font-medium">
              AniCare administrators are auditing your credentials.
            </p>
            <span className="text-[9px] bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded-full inline-block">
              Current Stage
            </span>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 opacity-70">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <Award className="w-4 h-4 shrink-0" />
              <span>Step 3: Dispatch Live</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Unlock emergency case acceptances and ambulance dispatch.
            </p>
          </div>
        </div>
      </div>

      {/* Application Snapshot Details */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
          Registered Rescuer Record
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'R'}
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block">Rescuer Name</span>
              <span className="font-bold text-slate-800">{user?.displayName || 'Registered Rescuer'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <Mail className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block">Email Address</span>
              <span className="font-bold text-slate-800 truncate block">{user?.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <Building2 className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block">Organization</span>
              <span className="font-bold text-slate-800">{user?.organization || 'Independent Rescuer'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block">Service Zone</span>
              <span className="font-bold text-slate-800">{user?.serviceArea || user?.address || 'Delhi NCR Grid'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action CTA & Testing Switcher */}
      <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 shadow-xs flex items-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Check Approval Status</span>
          </button>

          <button
            onClick={logout}
            className="py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl border border-red-200 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Demo Fast-Track Toggle */}
        <button
          onClick={toggleRescuerApprovalState}
          className="w-full sm:w-auto py-2.5 px-4 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-300" />
          <span>(Demo: Fast-Track Approve Account)</span>
        </button>
      </div>
    </motion.div>
  );
}

