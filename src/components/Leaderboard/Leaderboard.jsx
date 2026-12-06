import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { EASE_SMOOTH } from '../Motion/MotionPrimitives';
import { 
  ArrowLeft, 
  Trophy, 
  ShieldCheck, 
  Coins, 
  Flame, 
  Sparkles, 
  Award, 
  Check, 
  Star, 
  ChevronRight,
  TrendingUp,
  Heart
} from 'lucide-react';

// Community leaderboard mock data exactly matching the screenshot
const LEADERBOARD_DATA = {
  'ALL-TIME': {
    XP: [
      { id: 1, rank: 1, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: 125, isPodium: true },
      { id: 2, rank: 2, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: 90, isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: 60, isPodium: true },
      { id: 4, rank: 4, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: 50 },
      { id: 5, rank: 5, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: 45 },
      { id: 6, rank: 6, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L1', score: 45 },
      { id: 7, rank: 7, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: 45 },
      { id: 8, rank: 8, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: 40 },
      { id: 9, rank: 9, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: 40 },
      { id: 10, rank: 10, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: 40 },
    ],
    Trust: [
      { id: 1, rank: 1, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L3', score: '99%', isPodium: true },
      { id: 2, rank: 2, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: '98%', isPodium: true },
      { id: 3, rank: 3, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: '96%', isPodium: true },
      { id: 4, rank: 4, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: '95%' },
      { id: 5, rank: 5, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: '94%' },
      { id: 6, rank: 6, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: '92%' },
      { id: 7, rank: 7, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: '91%' },
      { id: 8, rank: 8, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: '90%' },
      { id: 9, rank: 9, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: '88%' },
      { id: 10, rank: 10, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: '87%' },
    ],
    Rescues: [
      { id: 1, rank: 1, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L3', score: '38 Rescues', isPodium: true },
      { id: 2, rank: 2, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: '29 Rescues', isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: '22 Rescues', isPodium: true },
      { id: 4, rank: 4, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L2', score: '18 Rescues' },
      { id: 5, rank: 5, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: '15 Rescues' },
      { id: 6, rank: 6, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: '14 Rescues' },
      { id: 7, rank: 7, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: '12 Rescues' },
      { id: 8, rank: 8, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: '10 Rescues' },
      { id: 9, rank: 9, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: '9 Rescues' },
      { id: 10, rank: 10, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: '8 Rescues' },
    ]
  },
  'THIS WEEK': {
    XP: [
      { id: 1, rank: 1, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: 45, isPodium: true },
      { id: 2, rank: 2, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: 35, isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: 25, isPodium: true },
      { id: 4, rank: 4, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: 20 },
      { id: 5, rank: 5, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: 18 },
      { id: 6, rank: 6, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L1', score: 15 },
      { id: 7, rank: 7, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: 12 },
      { id: 8, rank: 8, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: 10 },
      { id: 9, rank: 9, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: 10 },
      { id: 10, rank: 10, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: 8 },
    ],
    Trust: [
      { id: 1, rank: 1, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: '99%', isPodium: true },
      { id: 2, rank: 2, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L3', score: '98%', isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: '97%', isPodium: true },
      { id: 4, rank: 4, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: '95%' },
      { id: 5, rank: 5, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: '93%' },
      { id: 6, rank: 6, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: '91%' },
      { id: 7, rank: 7, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: '90%' },
      { id: 8, rank: 8, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: '89%' },
      { id: 9, rank: 9, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: '88%' },
      { id: 10, rank: 10, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: '87%' },
    ],
    Rescues: [
      { id: 1, rank: 1, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: '8 Rescues', isPodium: true },
      { id: 2, rank: 2, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: '6 Rescues', isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: '5 Rescues', isPodium: true },
      { id: 4, rank: 4, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L2', score: '4 Rescues' },
      { id: 5, rank: 5, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: '3 Rescues' },
      { id: 6, rank: 6, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: '3 Rescues' },
      { id: 7, rank: 7, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: '2 Rescues' },
      { id: 8, rank: 8, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: '2 Rescues' },
      { id: 9, rank: 9, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: '1 Rescue' },
      { id: 10, rank: 10, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: '1 Rescue' },
    ]
  },
  'THIS MONTH': {
    XP: [
      { id: 1, rank: 1, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: 95, isPodium: true },
      { id: 2, rank: 2, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: 70, isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: 48, isPodium: true },
      { id: 4, rank: 4, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: 38 },
      { id: 5, rank: 5, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: 32 },
      { id: 6, rank: 6, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L1', score: 30 },
      { id: 7, rank: 7, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: 28 },
      { id: 8, rank: 8, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: 24 },
      { id: 9, rank: 9, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: 20 },
      { id: 10, rank: 10, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: 18 },
    ],
    Trust: [
      { id: 1, rank: 1, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L3', score: '99%', isPodium: true },
      { id: 2, rank: 2, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: '98%', isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: '96%', isPodium: true },
      { id: 4, rank: 4, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L2', score: '95%' },
      { id: 5, rank: 5, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: '93%' },
      { id: 6, rank: 6, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: '92%' },
      { id: 7, rank: 7, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: '91%' },
      { id: 8, rank: 8, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: '90%' },
      { id: 9, rank: 9, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: '88%' },
      { id: 10, rank: 10, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: '87%' },
    ],
    Rescues: [
      { id: 1, rank: 1, name: 'Newprogressshiksh...', avatarText: 'NP', avatarType: 'emblem', code: 'RSP-11 • L3', score: '24 Rescues', isPodium: true },
      { id: 2, rank: 2, name: 'Yuvraj', avatarText: 'Y', avatarType: 'orange', code: 'RSP-09 • L3', score: '18 Rescues', isPodium: true },
      { id: 3, rank: 3, name: 'Manisha', avatarText: 'MD', avatarType: 'coral', code: 'RSP-34 • L2', score: '14 Rescues', isPodium: true },
      { id: 4, rank: 4, name: 'Vet Visit Pet Clinic', avatarText: 'VC', avatarType: 'cyan', code: 'RSP-26 • L2', score: '11 Rescues' },
      { id: 5, rank: 5, name: 'Lakshay Goyal', avatarText: 'LG', avatarType: 'blue', code: 'RSP-82 • L1', score: '9 Rescues' },
      { id: 6, rank: 6, name: 'Vanshita', avatarText: 'V', avatarType: 'red', code: 'RSP-65 • L1', score: '8 Rescues' },
      { id: 7, rank: 7, name: 'Arsalan Bakal', avatarText: 'AB', avatarType: 'purple', code: 'RSP-50 • L1', score: '7 Rescues' },
      { id: 8, rank: 8, name: 'Shruti', avatarText: 'S', avatarType: 'violet', code: 'RSP-208 • L1', score: '5 Rescues' },
      { id: 9, rank: 9, name: 'Hansika Singh', avatarText: 'HS', avatarType: 'emerald', code: 'RSP-24 • L1', score: '4 Rescues' },
      { id: 10, rank: 10, name: 'Zeeshan', avatarText: 'Z', avatarType: 'violetDark', code: 'RSP-15 • L1', score: '3 Rescues' },
    ]
  }
};

export default function Leaderboard({ onBack }) {
  const { user } = useAuth();

  // Active time filter: 'ALL-TIME' | 'THIS WEEK' | 'THIS MONTH'
  const [timeFilter, setTimeFilter] = useState('ALL-TIME');

  // Active metric filter: 'XP' | 'Trust' | 'Rescues'
  const [metricFilter, setMetricFilter] = useState('XP');

  // Live User XP from localStorage
  const [userXP, setUserXP] = useState(() => {
    try {
      return parseInt(localStorage.getItem('anicare_user_xp') || '120', 10);
    } catch (e) {
      return 120;
    }
  });

  // Listen for storage changes in case XP was earned in Mission Center
  useEffect(() => {
    const handleStorage = () => {
      try {
        const val = parseInt(localStorage.getItem('anicare_user_xp') || '120', 10);
        setUserXP(val);
      } catch (e) {}
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const currentDataset = LEADERBOARD_DATA[timeFilter][metricFilter] || [];
  const topThree = currentDataset.filter(item => item.isPodium);
  const remainingRanks = currentDataset.filter(item => !item.isPodium);

  // Podium items: #2 on left, #1 in center, #3 on right
  const rank1 = topThree.find(i => i.rank === 1);
  const rank2 = topThree.find(i => i.rank === 2);
  const rank3 = topThree.find(i => i.rank === 3);

  // Helper for avatar circle styling
  const renderAvatar = (avatarType, avatarText, customClasses = 'w-10 h-10 text-sm') => {
    switch (avatarType) {
      case 'orange':
        return (
          <div className={`${customClasses} rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 text-white font-extrabold flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
      case 'emblem':
        return (
          <div className={`${customClasses} rounded-full bg-white text-emerald-900 border-2 border-slate-200 flex items-center justify-center shadow-md p-0.5 overflow-hidden relative`}>
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#334155" strokeWidth="2" strokeDasharray="3,3" />
              <path id="curve" d="M 18,50 A 32,32 0 1,1 82,50" fill="transparent" />
              <text fontSize="8" fontWeight="bold" fill="#334155" textAnchor="middle">
                <textPath href="#curve" startOffset="50%">
                  BE KIND TO ANIMALS
                </textPath>
              </text>
              <circle cx="50" cy="55" r="18" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
              <text x="50" y="61" fontSize="16" textAnchor="middle">🐶</text>
            </svg>
          </div>
        );
      case 'coral':
      case 'red':
        return (
          <div className={`${customClasses} rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white font-black flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
      case 'blue':
        return (
          <div className={`${customClasses} rounded-full bg-sky-500 text-white font-black flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
      case 'cyan':
        return (
          <div className={`${customClasses} rounded-full bg-cyan-600 text-white font-black flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
      case 'purple':
        return (
          <div className={`${customClasses} rounded-full bg-purple-600 text-white font-black flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
      case 'violet':
      case 'violetDark':
        return (
          <div className={`${customClasses} rounded-full bg-indigo-600 text-white font-black flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
      case 'emerald':
      default:
        return (
          <div className={`${customClasses} rounded-full bg-emerald-700 text-white font-black flex items-center justify-center shadow-md`}>
            {avatarText}
          </div>
        );
    }
  };

  return (
    <div className="max-w-md mx-auto pb-16 animate-fade-in font-sans">
      
      {/* 1. TOP HEADER & SCREEN TITLE (PIXEL-PERFECT FROM SCREENSHOT) */}
      <div className="flex items-center gap-3.5 mb-4 px-2 pt-1">
        {onBack && (
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors active:scale-95"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
            Leaderboard
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Who's leading the rescue?
          </p>
        </div>
      </div>

      {/* 2. TIME TABS: ALL-TIME | THIS WEEK | THIS MONTH */}
      <div className="grid grid-cols-3 border-b border-slate-200 text-center text-xs font-black uppercase tracking-wider mb-4">
        {['ALL-TIME', 'THIS WEEK', 'THIS MONTH'].map((tab) => {
          const isActive = timeFilter === tab;
          return (
            <button
              key={tab}
              onClick={() => setTimeFilter(tab)}
              className={`pb-2.5 transition-colors relative ${
                isActive 
                  ? 'text-emerald-900 font-black' 
                  : 'text-slate-400 hover:text-slate-700 font-bold'
              }`}
            >
              <span>{tab}</span>
              {isActive && (
                <motion.span
                  layoutId="leaderboard-time-underline"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-800 rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 3. METRIC FILTER PILLS: [✓ XP] | [🛡️ Trust] | [🐾 Rescues] */}
      <div className="flex justify-center mb-5">
        <div className="inline-flex items-center bg-white border border-slate-200 rounded-full p-1 shadow-2xs">
          
          {/* XP Pill */}
          <button
            onClick={() => setMetricFilter('XP')}
            className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              metricFilter === 'XP'
                ? 'text-emerald-900 font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {metricFilter === 'XP' && (
              <motion.span
                layoutId="leaderboard-metric-pill"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-emerald-100/90 rounded-full shadow-2xs"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {metricFilter === 'XP' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              <span>XP</span>
            </span>
          </button>

          {/* Trust Pill */}
          <button
            onClick={() => setMetricFilter('Trust')}
            className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              metricFilter === 'Trust'
                ? 'text-emerald-900 font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {metricFilter === 'Trust' && (
              <motion.span
                layoutId="leaderboard-metric-pill"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-emerald-100/90 rounded-full shadow-2xs"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Trust</span>
            </span>
          </button>

          {/* Rescues Pill */}
          <button
            onClick={() => setMetricFilter('Rescues')}
            className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              metricFilter === 'Rescues'
                ? 'text-emerald-900 font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {metricFilter === 'Rescues' && (
              <motion.span
                layoutId="leaderboard-metric-pill"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-emerald-100/90 rounded-full shadow-2xs"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <span className="text-xs">🐾</span>
              <span>Rescues</span>
            </span>
          </button>

        </div>
      </div>

      {/* 4. THE PODIUM CONTAINER (DARK GREEN PEDESTAL BLOCK FROM SCREENSHOT) */}
      <motion.div
        key={`podium-${timeFilter}-${metricFilter}`}
        initial={{ opacity: 0.85, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: EASE_SMOOTH }}
        className="bg-gradient-to-b from-[#096643] via-[#085a3b] to-[#044029] rounded-3xl p-5 shadow-lg border border-emerald-700/50 mb-5 relative overflow-hidden"
      >
        
        {/* Subtle Ambient Sparkles Background */}
        <div className="animate-orb-slow absolute top-2 right-3 opacity-20 pointer-events-none">
          <Sparkles className="w-12 h-12 text-emerald-200" />
        </div>

        {/* 3 Pedestal Columns: #2 Left, #1 Center, #3 Right */}
        <div className="grid grid-cols-3 items-end gap-2 text-center pt-2">
          
          {/* #2 PODIUM (LEFT) */}
          {rank2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: EASE_SMOOTH }}
              className="flex flex-col items-center"
            >
              {/* Avatar */}
              <div className="relative mb-1">
                {renderAvatar(rank2.avatarType, rank2.avatarText, 'w-14 h-14 text-sm')}
              </div>
              {/* Name */}
              <span className="text-white text-[11px] font-bold truncate max-w-[85px] block leading-tight">
                {rank2.name}
              </span>
              {/* Badge Score */}
              <span className="text-emerald-200 text-[10px] font-bold flex items-center justify-center gap-1 mt-0.5 mb-2">
                <span>🥈</span>
                <span>{metricFilter === 'XP' ? `${rank2.score} XP` : rank2.score}</span>
              </span>
              {/* Pedestal Block */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.4, delay: 0.14, ease: EASE_SMOOTH }}
                style={{ originY: 1 }}
                className="w-full bg-[#1e6149] rounded-t-2xl h-22 flex items-center justify-center shadow-inner border-t border-emerald-500/30"
              >
                <span className="text-emerald-100/90 font-black text-xl">#2</span>
              </motion.div>
            </motion.div>
          )}

          {/* #1 PODIUM (CENTER - TALLEST) */}
          {rank1 && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.02, ease: EASE_SMOOTH }}
              className="flex flex-col items-center"
            >
              {/* Avatar */}
              <div className="relative mb-1">
                {renderAvatar(rank1.avatarType, rank1.avatarText, 'w-16 h-16 text-xl')}
              </div>
              {/* Name */}
              <span className="text-white text-xs font-black truncate max-w-[100px] block leading-tight">
                {rank1.name}
              </span>
              {/* Badge Score */}
              <span className="text-amber-200 text-[11px] font-bold flex items-center justify-center gap-1 mt-0.5 mb-2">
                <span>🥇</span>
                <span>{metricFilter === 'XP' ? `${rank1.score} XP` : rank1.score}</span>
              </span>
              {/* Pedestal Block (Lime Green as in Screenshot) */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.45, delay: 0.08, ease: EASE_SMOOTH }}
                style={{ originY: 1 }}
                className="w-full bg-[#528d28] rounded-t-2xl h-32 flex items-center justify-center shadow-inner border-t border-lime-300/40"
              >
                <span className="text-[#f1fa44] font-black text-2xl tracking-tight">#1</span>
              </motion.div>
            </motion.div>
          )}

          {/* #3 PODIUM (RIGHT) */}
          {rank3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.14, ease: EASE_SMOOTH }}
              className="flex flex-col items-center"
            >
              {/* Avatar */}
              <div className="relative mb-1">
                {renderAvatar(rank3.avatarType, rank3.avatarText, 'w-14 h-14 text-sm')}
              </div>
              {/* Name */}
              <span className="text-white text-[11px] font-bold truncate max-w-[85px] block leading-tight">
                {rank3.name}
              </span>
              {/* Badge Score */}
              <span className="text-amber-200/90 text-[10px] font-bold flex items-center justify-center gap-1 mt-0.5 mb-2">
                <span>🥉</span>
                <span>{metricFilter === 'XP' ? `${rank3.score} XP` : rank3.score}</span>
              </span>
              {/* Pedestal Block */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.38, delay: 0.18, ease: EASE_SMOOTH }}
                style={{ originY: 1 }}
                className="w-full bg-[#3d6029] rounded-t-2xl h-18 flex items-center justify-center shadow-inner border-t border-amber-600/30"
              >
                <span className="text-[#f59e0b] font-black text-xl">#3</span>
              </motion.div>
            </motion.div>
          )}

        </div>
      </motion.div>

      {/* 5. CURRENT USER LIVE STANDING CARD */}
      {user && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 rounded-2xl p-3 mb-4 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs font-black text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-md">
              YOU
            </span>
            <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-black text-xs flex items-center justify-center shadow-2xs">
              {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <p className="text-xs font-black text-slate-900 leading-tight">
                {user.displayName || 'You (Citizen Volunteer)'}
              </p>
              <p className="text-[10px] font-bold text-emerald-700">
                RSP-01 • Active Responder
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-emerald-300 px-3 py-1 rounded-full shadow-2xs">
            <span className="text-xs">🪙</span>
            <span className="text-xs font-black text-emerald-900 font-mono">
              {metricFilter === 'XP' ? `${userXP} XP` : metricFilter === 'Trust' ? '98%' : '16 Rescues'}
            </span>
          </div>
        </div>
      )}

      {/* 6. RANKED ROWS (#4 TO #10) - EXACTLY AS SEEN IN SCREENSHOT */}
      <div className="space-y-2.5">
        {remainingRanks.map((item, idx) => (
          <motion.div
            key={`${timeFilter}-${metricFilter}-${item.id}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.28), ease: EASE_SMOOTH }}
            whileHover={{ y: -2, transition: { duration: 0.18 } }}
            className="bg-white rounded-2xl p-3 sm:p-3.5 border border-slate-200/90 shadow-2xs hover:shadow-sm hover:border-emerald-300 transition-colors flex items-center justify-between group"
          >
            {/* Left Section: Rank + Avatar + Details */}
            <div className="flex items-center gap-3 min-w-0">
              {/* Rank number like #4, #5 */}
              <span className="text-xs sm:text-sm font-bold text-slate-400 w-6 text-left shrink-0">
                #{item.rank}
              </span>

              {/* Avatar circle */}
              <div className="shrink-0">
                {renderAvatar(item.avatarType, item.avatarText, 'w-10 h-10 text-xs')}
              </div>

              {/* Name & Subtitle Code */}
              <div className="min-w-0">
                <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm group-hover:text-emerald-800 transition-colors truncate">
                  {item.name}
                </h4>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
                  {item.code}
                </p>
              </div>
            </div>

            {/* Right Section: Score with Coin Icon (Matching Screenshot 🪙 50, 🪙 45, etc.) */}
            <div className="shrink-0 ml-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50/70 border border-amber-200/80 shadow-2xs">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 text-slate-950 text-[9px] flex items-center justify-center font-bold">
                  🪙
                </span>
                <span className="text-xs font-black text-slate-800 font-mono">
                  {item.score}
                </span>
              </div>
            </div>

          </motion.div>
        ))}
      </div>

      {/* Bottom Info Tip */}
      <div className="text-center mt-6 p-4 rounded-2xl bg-white border border-slate-200/70 text-[11px] text-slate-500">
        <p className="font-semibold text-slate-700">How to climb the Leaderboard?</p>
        <p className="mt-1">
          Verify hospitals and rescue centers in the <strong>Mission Center</strong> (+15 to +25 XP) or report verified animal rescues in need!
        </p>
      </div>

    </div>
  );
}
