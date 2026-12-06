import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { subscribeToCases, isCaseCompleted } from '../../services/dbService';
import { EASE_SMOOTH, CountUpNumber } from '../Motion/MotionPrimitives';
import { HeartHandshake, Sparkles, MapPin, ArrowRight, Activity, CheckCircle2, Shield, Heart, Building2 } from 'lucide-react';

export default function HeroSection({ onOpenReportModal, onTrackCase, onViewAnalytics, onNavigateToAdopt, onNavigateToDirectory }) {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToCases(setCases);
    return () => unsubscribe && unsubscribe();
  }, []);

  const activeCases = cases.filter(c => !isCaseCompleted(c.status));
  const latestCase = cases.length > 0 ? cases[0] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_SMOOTH }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#10192D] via-[#006B63] to-[#07865F] text-white shadow-xl p-6 md:p-10 mb-6 border border-[#07865F]/40"
    >
      {/* Background ambient glow shapes */}
      <div className="animate-orb-slow absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="animate-orb-slow absolute -bottom-24 -left-24 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Hero Text */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: EASE_SMOOTH }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-600/50 text-emerald-200 text-xs font-bold tracking-wide shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Real-time Wildlife & Street Animal Emergency Grid</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold font-heading tracking-tight leading-[1.1] text-white">
            Locate. Report. <br />
            <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 bg-clip-text text-transparent">
              Rescue Injured Street Animals.
            </span>
          </h1>

          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl font-normal">
            AniCare bridges citizens with certified animal rescuers, veterinary hospitals, and NGOs. Report accidents, plastic ingestion, or string entanglements in real-time with automatic device GPS accuracy and live AI vision triaging.
          </p>

          {/* Action Button Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              onClick={onOpenReportModal}
              className="px-6 py-4 bg-gradient-to-r from-red-600 via-emerald-700 to-emerald-800 hover:from-red-700 hover:to-emerald-900 text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2.5 group"
            >
              <HeartHandshake className="w-5 h-5 text-amber-300 group-hover:scale-110 transition-transform" />
              <span>Report Injured Animal</span>
              <ArrowRight className="w-4 h-4 opacity-80 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onNavigateToAdopt}
              className="px-5 py-4 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 hover:text-white border border-emerald-400/40 font-bold text-sm rounded-2xl backdrop-blur-md transition-all flex items-center justify-center gap-2 group shadow-lg"
            >
              <Heart className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform fill-amber-300/30" />
              <span>Browse Adoption</span>
              <span className="bg-emerald-400 text-slate-950 font-extrabold text-[9px] px-1.5 py-0.5 rounded shadow">
                Adopt
              </span>
            </button>

            <button
              onClick={onNavigateToDirectory}
              className="px-5 py-4 bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 hover:text-white border border-teal-400/40 font-bold text-sm rounded-2xl backdrop-blur-md transition-all flex items-center justify-center gap-2 group shadow-lg"
            >
              <Building2 className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
              <span>Hospitals & Rescues</span>
              <span className="bg-teal-400 text-slate-950 font-extrabold text-[9px] px-1.5 py-0.5 rounded shadow">
                24x7
              </span>
            </button>

            <button
              onClick={onTrackCase}
              className="px-4 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm rounded-2xl backdrop-blur-md transition-all flex items-center justify-center gap-2"
            >
              <Activity className="w-4 h-4 text-emerald-300" />
              <span>Track Case Progress</span>
            </button>
          </div>

          {/* EVS Feature Badges */}
          <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Real-Time Device GPS Lock</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Reverse Geocode Street Addresses</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Real Database Synchronization</span>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Live Network Grid Card */}
        <motion.div
          initial={{ opacity: 0, x: 18, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.12, ease: EASE_SMOOTH }}
          className="lg:col-span-5"
        >
          <div className="bg-slate-900/80 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="font-bold text-sm text-white font-heading">Real Database Grid</span>
              </div>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                Live Data Feed
              </span>
            </div>

            {/* Live Metrics Ticker */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Active Emergency Cases</p>
                <p className="text-2xl font-extrabold text-amber-400 font-heading mt-0.5">
                  <CountUpNumber value={activeCases.length} suffix=" Cases" duration={0.8} />
                </p>
                <p className="text-[10px] text-emerald-400 mt-1">Real database records</p>
              </div>

              <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Total Reports Logged</p>
                <p className="text-2xl font-extrabold text-emerald-400 font-heading mt-0.5">
                  <CountUpNumber value={cases.length} suffix=" Total" duration={0.8} />
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Live synchronized</p>
              </div>
            </div>

            {/* Latest Active Incident Snippet */}
            {latestCase ? (
              <div className="bg-emerald-950/60 border border-emerald-800/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-900/80 px-2 py-0.5 rounded">
                    Latest Incident Logged
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">#{latestCase.trackingCode}</span>
                </div>
                <div className="flex gap-3 items-center">
                  {latestCase.photoUrl ? (
                    <img
                      src={latestCase.photoUrl}
                      alt={latestCase.animalType}
                      className="w-14 h-14 rounded-xl object-cover border border-emerald-700 shrink-0 bg-slate-900"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-emerald-900 flex items-center justify-center text-xl shrink-0">
                      🐾
                    </div>
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-white">{latestCase.animalType} Rescue</h4>
                    <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{latestCase.address}</p>
                    <span className="inline-block text-[10px] text-amber-300 font-semibold mt-1">
                      ⚡ Status: {latestCase.status}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 text-center text-xs text-slate-400 space-y-2">
                <p className="font-bold text-white">Database Initialized & Ready</p>
                <p>No emergency reports logged yet. Click "Report An Injured Animal" to submit your first report with real GPS coordinates.</p>
              </div>
            )}

            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onViewAnalytics}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <span>View Real Environmental Studies Analytics</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
