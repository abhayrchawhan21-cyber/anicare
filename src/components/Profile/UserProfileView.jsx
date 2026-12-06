import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import AdoptionProfileSection from './AdoptionProfileSection';
import { CountUpNumber, AnimatedProgressBar, EASE_SMOOTH } from '../Motion/MotionPrimitives';
import confetti from 'canvas-confetti';
import { 
  User, 
  ShieldCheck, 
  HeartHandshake, 
  Award, 
  Coins, 
  Gift, 
  Users, 
  UserPlus, 
  Check, 
  X, 
  MapPin, 
  Phone, 
  Mail, 
  Building2, 
  Clock, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Edit3, 
  Camera, 
  ExternalLink, 
  ShoppingBag, 
  BookOpen, 
  Package, 
  Activity, 
  Share2, 
  ArrowLeft,
  ChevronRight,
  Flame,
  Star,
  LogOut,
  Trophy
} from 'lucide-react';

// Preset avatar options for instant profile personalization
const PRESET_AVATARS = [
  { id: 'rescuer_hero', label: 'Rescuer Hero', emoji: '🦸', bg: 'bg-emerald-600' },
  { id: 'vet_doctor', label: 'Vet Medic', emoji: '🩺', bg: 'bg-teal-600' },
  { id: 'dog_guardian', label: 'Dog Guardian', emoji: '🐕', bg: 'bg-amber-600' },
  { id: 'cat_whisperer', label: 'Cat Whisperer', emoji: '🐈', bg: 'bg-purple-600' },
  { id: 'bird_protector', label: 'Avian Defender', emoji: '🦅', bg: 'bg-sky-600' },
  { id: 'wildlife_ally', label: 'Wildlife Ally', emoji: '🌿', bg: 'bg-emerald-800' }
];

// XP Rewards Catalog exactly matching user's request (Book for 25 XP, Bag for 100 XP, etc.)
const REWARDS_CATALOG = [
  {
    id: 'reward-book-25',
    title: 'Urban Wildlife & Street Animal First-Aid Handbook',
    category: 'Educational Guide',
    cost: 25,
    icon: '📚',
    tag: 'Popular for Beginners',
    description: 'Comprehensive illustrated pocket book & citizen manual detailing emergency wound triage, heatstroke stabilization, avian handling, and safe transport protocols.',
    deliverable: 'Physical Book + Instant PDF Edition'
  },
  {
    id: 'reward-collars-50',
    title: 'Reflective Night-Glow Animal Safety Collars (Pack of 3)',
    category: 'Safety Gear',
    cost: 50,
    icon: '🦺',
    tag: 'Community Life-Saver',
    description: 'High-luminosity neon reflective safety collars with breakaway emergency releases to safeguard stray street dogs and community cats from nighttime vehicle accidents.',
    deliverable: 'Delivered to your address'
  },
  {
    id: 'reward-bag-100',
    title: 'AniCare Heavy-Duty Waterproof Rescuer Canvas Bag',
    category: 'Field Equipment',
    cost: 100,
    icon: '🎒',
    tag: 'Official Field Gear',
    description: 'Rugged water-resistant ballistic canvas kit bag with modular pockets for animal treats, medical sprays, leashes, and emergency first-aid supplies.',
    deliverable: 'Official AniCare Merchandise'
  },
  {
    id: 'reward-kit-150',
    title: 'Professional Animal Rescue Emergency Trauma Kit',
    category: 'Veterinary Supplies',
    cost: 150,
    icon: '🩺',
    tag: 'Medical Grade',
    description: 'Clinical trauma kit packed with povidone iodine, sterile gauze rolls, burn dressings, digital pet thermometer, tick remover, and veterinary splints.',
    deliverable: 'Complete Veterinary Trauma Box'
  },
  {
    id: 'reward-jacket-250',
    title: 'Official Field Rescuer High-Vis Storm Vest / Jacket',
    category: 'Official Uniform',
    cost: 250,
    icon: '🧥',
    tag: 'Elite Responder Only',
    description: 'Tailored neon weather-resistant safety vest with embroidered AniCare Rescuer badge and 3M reflective safety bands for field rescue operations.',
    deliverable: 'Custom Fitted Official Uniform'
  }
];

export default function UserProfileView({ onBack, onNavigateToDirectory, onNavigateToAdopt }) {
  const { user, updateUserProfile, logout } = useAuth();

  // Active Main Tab inside Profile: 'rewards' | 'community' | 'details' | 'edit'
  const [activeTab, setActiveTab] = useState('rewards');

  // Live User XP from localStorage (tied to Mission Center & claims)
  const [userXP, setUserXP] = useState(() => {
    try {
      return parseInt(localStorage.getItem('anicare_user_xp') || '120', 10);
    } catch (e) {
      return 120;
    }
  });

  // Claimed Rewards state
  const [claimedRewards, setClaimedRewards] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('anicare_claimed_rewards') || '{}');
    } catch (e) {
      return {};
    }
  });

  // Community Follow Requests
  const [followRequests, setFollowRequests] = useState([
    {
      id: 'req-1',
      name: 'Yuvraj',
      avatar: 'Y',
      avatarBg: 'bg-amber-500',
      role: 'Top Field Rescuer',
      rank: '🥇 #1 Rescuer • 125 XP',
      mutualRescues: 4,
      zone: 'Indiranagar & East Bangalore',
      note: 'Hey! Would love to connect and co-respond to emergency dog rescues together.'
    },
    {
      id: 'req-2',
      name: 'Manisha',
      avatar: 'MD',
      avatarBg: 'bg-rose-500',
      role: 'Certified Rescuer',
      rank: '🥉 #3 Rescuer • 60 XP',
      mutualRescues: 2,
      zone: 'Koramangala Zone',
      note: 'Requested to follow your rescue cases and adoption listings.'
    },
    {
      id: 'req-3',
      name: 'Vet Visit Pet Clinic',
      avatar: 'VC',
      avatarBg: 'bg-sky-500',
      role: '24x7 Emergency Hospital',
      rank: 'RSP-26 • Level 3 Trauma Unit',
      mutualRescues: 7,
      zone: 'Central Bangalore',
      note: 'Invited you to the Bangalore Emergency Hospital Rapid Dispatch Network.'
    }
  ]);

  // Community Network Connections stats
  const [connectionsCount, setConnectionsCount] = useState({
    followers: 142,
    following: 89,
    rescuesAssisted: 16
  });

  // Success Notification banner
  const [alertBanner, setAlertBanner] = useState('');

  // Profile Edit Form State
  const [editFormData, setEditFormData] = useState({
    displayName: user?.displayName || 'Abhay',
    phone: user?.phone || '+91 98765 43210',
    address: user?.address || 'Indiranagar, Bangalore, Karnataka',
    organization: user?.organization || (user?.role === 'rescuer' ? 'Wildlife Rescue / CARE Bangalore' : 'Citizen Safeguard'),
    bio: user?.bio || 'Passionate street animal advocate & active volunteer responder in Bangalore. Dedicated to zero suffering for urban animals.',
    avatarEmoji: user?.avatarEmoji || '🦸',
    serviceArea: user?.serviceArea || 'Bangalore East & Central Grid',
    vehicle: user?.vehicle || 'Two-Wheeler Emergency First-Aid Unit with Pet Crate'
  });

  // Rescuer Active Dispatch Availability Toggle
  const [isAvailableForDispatch, setIsAvailableForDispatch] = useState(true);

  // Sync XP changes
  useEffect(() => {
    const handleStorage = () => {
      try {
        const xp = parseInt(localStorage.getItem('anicare_user_xp') || '120', 10);
        setUserXP(xp);
      } catch (e) {}
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  if (!user) return null;

  const isRescuer = user.role === 'rescuer';
  const roleTitle = isRescuer ? 'Certified Field Rescuer' : 'Citizen Safeguard';
  const roleBadge = isRescuer ? 'RSP-BLR-042 • Level 3' : 'Citizen Defender • Level 2';

  // Handle Reward Claim
  const handleClaimReward = (reward) => {
    if (claimedRewards[reward.id]) return;

    if (userXP < reward.cost) {
      setAlertBanner(`You need ${reward.cost - userXP} more XP to claim this reward! Earn XP by verifying facilities in the Mission Center.`);
      setTimeout(() => setAlertBanner(''), 4000);
      return;
    }

    const orderId = `RWD-BLR-${Math.floor(1000 + Math.random() * 9000)}`;
    const remainingXP = userXP - reward.cost;

    const nextClaimed = {
      ...claimedRewards,
      [reward.id]: {
        orderId,
        claimedAt: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
        title: reward.title,
        cost: reward.cost,
        deliverable: reward.deliverable
      }
    };

    setClaimedRewards(nextClaimed);
    setUserXP(remainingXP);

    localStorage.setItem('anicare_claimed_rewards', JSON.stringify(nextClaimed));
    localStorage.setItem('anicare_user_xp', remainingXP.toString());

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {}

    setAlertBanner(`🎉 Reward Claimed! "${reward.title}" has been registered. Order #${orderId}`);
    setTimeout(() => setAlertBanner(''), 5000);
  };

  // Handle Follow Request Action
  const handleAcceptRequest = (request) => {
    setFollowRequests(prev => prev.filter(r => r.id !== request.id));
    setConnectionsCount(prev => ({ ...prev, followers: prev.followers + 1 }));
    setAlertBanner(`🤝 Connected with ${request.name}! Added to your community rescue network.`);
    setTimeout(() => setAlertBanner(''), 4000);
  };

  const handleDeclineRequest = (requestId) => {
    setFollowRequests(prev => prev.filter(r => r.id !== requestId));
  };

  // Handle Profile Update Submission
  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUserProfile && updateUserProfile(editFormData);
    setAlertBanner('✓ Profile details successfully updated!');
    setActiveTab('rewards');
    setTimeout(() => setAlertBanner(''), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto pb-16 animate-fade-in font-sans space-y-6">
      
      {/* 1. TOP NAVIGATION / BACK BUTTON */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-emerald-800 bg-white border border-slate-200 px-3.5 py-2 rounded-2xl shadow-2xs hover:shadow-sm transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-700" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{isRescuer ? 'Verified Rescuer Account' : 'Verified Citizen Account'}</span>
          </span>
        </div>
      </div>

      {/* Floating Notification Alert */}
      {alertBanner && (
        <div className="bg-emerald-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-lg border border-emerald-500 flex items-center justify-between animate-fade-in">
          <span>{alertBanner}</span>
          <button onClick={() => setAlertBanner('')} className="text-emerald-300 hover:text-white">✕</button>
        </div>
      )}

      {/* 2. PROFILE HERO HEADER CARD */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        
        {/* Decorative Top Banner Pattern */}
        <div className={`h-32 sm:h-36 ${
          isRescuer 
            ? 'bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900' 
            : 'bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950'
        } relative p-6 flex justify-between items-start text-white`}>
          <div className="flex items-center gap-2">
            <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isRescuer ? 'Field Responder Station' : 'Citizen Welfare Station'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('edit')}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-white/30 flex items-center gap-1.5 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit Profile</span>
            </button>
          </div>
        </div>

        {/* Profile Info Row Overlapping the Banner */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-4">
            
            {/* User Avatar & Name */}
            <div className="flex items-end gap-4">
              <div className="relative group">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-400 via-orange-500 to-emerald-600 text-white font-black text-3xl flex items-center justify-center shadow-xl border-4 border-white shrink-0 overflow-hidden">
                  {editFormData.avatarEmoji || (user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U')}
                </div>
                <button
                  onClick={() => setActiveTab('edit')}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-xl bg-slate-900 text-white border-2 border-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
                  title="Change Avatar"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-slate-900 font-heading tracking-tight">
                    {editFormData.displayName || user.displayName}
                  </h2>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-300">
                    {roleBadge}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-500 mt-0.5 flex items-center gap-1">
                  <span>{editFormData.organization || (isRescuer ? 'CARE Bangalore Field Team' : 'Citizen Safeguard')}</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-semibold">{editFormData.address}</span>
                </p>
              </div>
            </div>

            {/* Live XP Points Counter Pill (Dynamic Integration) */}
            <div className="bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-200/90 rounded-2xl p-3 flex items-center gap-3.5 self-start sm:self-auto shadow-2xs">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xl shadow">
                🪙
              </div>
              <div>
                <span className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">
                  Total XP Gained
                </span>
                <span className="block text-lg font-black text-slate-900 font-mono leading-none mt-0.5">
                  {userXP} XP
                </span>
                <span className="text-[10px] font-bold text-emerald-700">
                  {Object.keys(claimedRewards).length} Rewards Claimed
                </span>
              </div>
            </div>

          </div>

          {/* User Bio */}
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl mt-2 font-normal">
            {editFormData.bio}
          </p>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 mt-4 border-t border-slate-100">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Followers</span>
              <span className="text-lg font-black text-slate-900 font-mono mt-0.5 block">{connectionsCount.followers}</span>
              <span className="text-[10px] text-emerald-700 font-semibold">Local Animal Lovers</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Following</span>
              <span className="text-lg font-black text-slate-900 font-mono mt-0.5 block">{connectionsCount.following}</span>
              <span className="text-[10px] text-slate-500 font-semibold">Rescuers & Shelters</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Leaderboard Rank</span>
              <span className="text-lg font-black text-amber-600 font-mono mt-0.5 block">#2 Bangalore</span>
              <span className="text-[10px] text-amber-800 font-semibold">Active Contributor</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Rescues Supported</span>
              <span className="text-lg font-black text-emerald-700 font-mono mt-0.5 block">{connectionsCount.rescuesAssisted}</span>
              <span className="text-[10px] text-emerald-800 font-semibold">Verified Incidents</span>
            </div>
          </div>

          {/* Rescuer Dispatch Status Toggle (Only for Rescuer) */}
          {isRescuer && (
            <div className="mt-4 p-3.5 bg-teal-50 border border-teal-200 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className={`w-3 h-3 rounded-full ${isAvailableForDispatch ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
                <div>
                  <span className="text-xs font-black text-teal-950 block">Emergency Dispatch Readiness</span>
                  <span className="text-[11px] text-teal-700">
                    {isAvailableForDispatch ? 'Active: Ready to receive emergency dispatch calls in Indiranagar/Koramangala' : 'Off Duty: Temporary break from new field dispatches'}
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setIsAvailableForDispatch(!isAvailableForDispatch)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors flex items-center gap-2 ${
                  isAvailableForDispatch
                    ? 'bg-teal-800 text-white shadow-2xs'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isAvailableForDispatch ? 'bg-emerald-300' : 'bg-slate-400'}`} />
                {isAvailableForDispatch ? 'On Duty' : 'Go On Duty'}
              </motion.button>
            </div>
          )}

        </div>
      </div>

      {/* 3. PROFILE TABS BAR */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 scrollbar-none text-xs font-black uppercase tracking-wider">
        <button
          onClick={() => setActiveTab('rewards')}
          className={`relative pb-3 px-4 flex items-center gap-2 transition-colors shrink-0 ${
            activeTab === 'rewards'
              ? 'text-emerald-800'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Gift className="w-4 h-4 text-amber-500" />
          <span>XP Points Rewards Store ({REWARDS_CATALOG.length})</span>
          {activeTab === 'rewards' && (
            <motion.span
              layoutId="profile-active-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('community')}
          className={`relative pb-3 px-4 flex items-center gap-2 transition-colors shrink-0 ${
            activeTab === 'community'
              ? 'text-emerald-800'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-600" />
          <span>Community & Follow Requests</span>
          {followRequests.length > 0 && (
            <motion.span
              key={followRequests.length}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center font-black"
            >
              {followRequests.length}
            </motion.span>
          )}
          {activeTab === 'community' && (
            <motion.span
              layoutId="profile-active-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('details')}
          className={`relative pb-3 px-4 flex items-center gap-2 transition-colors shrink-0 ${
            activeTab === 'details'
              ? 'text-emerald-800'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Activity className="w-4 h-4 text-teal-600" />
          <span>{isRescuer ? 'Field Gear & Certifications' : 'Adoption & Reporting Activity'}</span>
          {activeTab === 'details' && (
            <motion.span
              layoutId="profile-active-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('edit')}
          className={`relative pb-3 px-4 flex items-center gap-2 transition-colors shrink-0 ${
            activeTab === 'edit'
              ? 'text-emerald-800'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Edit3 className="w-4 h-4 text-slate-500" />
          <span>Edit Profile</span>
          {activeTab === 'edit' && (
            <motion.span
              layoutId="profile-active-tab"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
            />
          )}
        </button>
      </div>

      {/* 4. TAB CONTENT */}
      <AnimatePresence mode="wait">
      {activeTab === 'rewards' && (
        <motion.div
          key="profile-tab-rewards"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          className="space-y-6"
        >
          
          {/* XP Progress & Level Breakdown Card */}
          <div className="bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-lg border border-emerald-600/40 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2">
                  <Flame className="w-3.5 h-3.5" />
                  Live AniCare XP Points
                </span>
                <h3 className="text-2xl font-black font-heading">
                  You Have Gained <span className="text-amber-400"><CountUpNumber value={userXP} suffix=" XP" duration={0.8} /></span>
                </h3>
                <p className="text-xs text-slate-300 max-w-lg mt-1 leading-relaxed">
                  Every animal rescue report, shelter data verification, and pet adoption helps you earn points. Redeem your points below for real rewards!
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shrink-0 text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-200 block">Tier Level</span>
                <span className="text-xl font-black text-white block mt-0.5">Level 2 Guardian</span>
                <span className="text-[10px] text-amber-300 font-semibold block mt-0.5">80 XP to Level 3 (Rescuer Elite)</span>
              </div>
            </div>

            {/* Level Progress Bar */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-bold text-slate-300">
                <span>Progress: {userXP} / 200 XP</span>
                <span className="font-mono text-amber-300">{Math.min(100, Math.round((userXP / 200) * 100))}%</span>
              </div>
              <AnimatedProgressBar
                percent={Math.min(100, Math.round((userXP / 200) * 100))}
                heightClass="h-2.5"
                trackClass="bg-white/20"
                className="from-amber-400 to-emerald-400"
              />
            </div>

            {/* How to earn more XP points strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-white/10 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+25 XP per Hospital verification</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+50 XP per emergency incident report</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+30 XP per confirmed adoption</span>
              </div>
            </div>
          </div>

          {/* Section Header: The Rewards Store */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 font-heading">
                XP Rewards Catalog
              </h3>
              <p className="text-xs text-slate-500">
                Exchange your earned XP points for animal first-aid guides, rescuer gear, and field equipment.
              </p>
            </div>
            <span className="text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
              Available to Redeem: {userXP} XP
            </span>
          </div>

          {/* Rewards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {REWARDS_CATALOG.map((reward, idx) => {
              const isClaimed = Boolean(claimedRewards[reward.id]);
              const canAfford = userXP >= reward.cost;

              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.05, ease: EASE_SMOOTH }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`bg-white rounded-3xl p-5 border transition-colors flex flex-col justify-between space-y-4 shadow-xs relative ${
                    isClaimed 
                      ? 'border-emerald-300 bg-emerald-50/20' 
                      : canAfford 
                        ? 'border-slate-200/90 hover:border-emerald-400 hover:shadow-md' 
                        : 'border-slate-200 opacity-90'
                  }`}
                >
                  <div className="space-y-3">
                    
                    {/* Top Row: Icon + Points Tag */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-3xl shadow-xs border border-emerald-200 shrink-0">
                        {reward.icon}
                      </div>

                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full text-xs font-black font-mono shadow-2xs">
                          <span>🪙</span>
                          <span>{reward.cost} XP</span>
                        </span>
                        <span className="block text-[10px] text-slate-400 font-bold mt-1 uppercase">
                          {reward.category}
                        </span>
                      </div>
                    </div>

                    {/* Reward Title & Tag */}
                    <div>
                      <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md mb-1.5">
                        {reward.tag}
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-sm font-heading leading-snug">
                        {reward.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {reward.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{reward.deliverable}</span>
                    </div>

                  </div>

                  {/* Claim Button */}
                  <div className="pt-2">
                    {isClaimed ? (
                      <div className="w-full py-2.5 px-3 bg-emerald-100/80 border border-emerald-300 text-emerald-900 rounded-xl text-center text-xs font-black flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Claimed • {claimedRewards[reward.id].orderId}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleClaimReward(reward)}
                        className={`w-full py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 ${
                          canAfford
                            ? 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-md hover:shadow-lg'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Gift className="w-4 h-4" />
                        <span>{canAfford ? `Claim for ${reward.cost} XP` : `Need ${reward.cost - userXP} More XP`}</span>
                      </button>
                    )}
                  </div>

                </motion.div>
              );
            })}
          </div>

        </motion.div>
      )}

      {/* 5. TAB 2: COMMUNITY & FOLLOW REQUESTS (EXACT USER REQUIREMENT) */}
      {activeTab === 'community' && (
        <motion.div
          key="profile-tab-community"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          className="space-y-6"
        >
          
          {/* Pending Follow & Network Requests */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 font-heading flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-emerald-700" />
                  <span>Incoming Follow & Collaboration Requests</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Rescuers and citizens who want to coordinate animal rescue dispatches with you.
                </p>
              </div>

              <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-2.5 py-0.5 rounded-full">
                {followRequests.length} Pending
              </span>
            </div>

            {followRequests.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto text-xl">
                  ✓
                </div>
                <p className="text-xs font-bold text-slate-700">All caught up! No pending follow requests.</p>
                <p className="text-[11px] text-slate-400">Other responders in Bangalore will discover your profile as you report cases.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {followRequests.map((request) => (
                    <motion.div
                      layout
                      key={request.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24, transition: { duration: 0.2 } }}
                      className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-300 transition-colors"
                    >
                    <div className="flex items-start gap-3.5">
                      <div className={`w-11 h-11 rounded-2xl ${request.avatarBg} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-2xs`}>
                        {request.avatar}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-slate-900 text-sm">
                            {request.name}
                          </h4>
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.2 rounded-full">
                            {request.rank}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {request.role} • {request.zone} • {request.mutualRescues} Mutual Rescues
                        </p>
                        <p className="text-xs text-slate-600 bg-white p-2 rounded-xl border border-slate-200/80 mt-1.5 italic">
                          "{request.note}"
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(request)}
                        className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1 transition-all active:scale-95"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeclineRequest(request.id)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs rounded-xl border border-slate-200 transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Ignore</span>
                      </button>
                    </div>

                  </motion.div>
                ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Community Badges & Accolades */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 font-heading flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>Community Honors & Badges</span>
              </h3>
              <p className="text-xs text-slate-500">
                Badges earned through community trust and verifiable animal rescue impact.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-1">
                <span className="text-2xl block">🛡️</span>
                <span className="text-xs font-black text-amber-950 block">Guardian Tier 2</span>
                <span className="text-[10px] text-amber-700 font-medium block">100% Verified Reports</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                <span className="text-2xl block">🐾</span>
                <span className="text-xs font-black text-emerald-950 block">Stray Champion</span>
                <span className="text-[10px] text-emerald-700 font-medium block">3+ Street Animal Rescues</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-center space-y-1">
                <span className="text-2xl block">🏛️</span>
                <span className="text-xs font-black text-teal-950 block">Data Healer</span>
                <span className="text-[10px] text-teal-700 font-medium block">Mission Center Verifier</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-center space-y-1">
                <span className="text-2xl block">⚡</span>
                <span className="text-xs font-black text-purple-950 block">Fast Dispatcher</span>
                <span className="text-[10px] text-purple-700 font-medium block">Rapid 15-Min Response</span>
              </div>
            </div>
          </div>

        </motion.div>
      )}

      {/* 6. TAB 3: ROLE DETAILS (RESCUER VS CITIZEN) */}
      {activeTab === 'details' && (
        <motion.div
          key="profile-tab-details"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          className="space-y-6"
        >
          
          {isRescuer ? (
            /* RESCUER SPECIFIC VIEW */
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 font-heading flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-teal-700" />
                  <span>Certified Field Rescuer Dossier</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Government & NGO verified credentials for official Bangalore animal rescue dispatch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Rescuer ID & Call Sign</span>
                  <p className="text-sm font-black text-slate-900 font-mono">RSP-BLR-042</p>
                  <p className="text-[11px] text-emerald-700 font-bold">✓ Approved & Verified Active</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Parent NGO / Shelter</span>
                  <p className="text-sm font-black text-slate-900">{editFormData.organization}</p>
                  <p className="text-[11px] text-slate-500">Bangalore Care Hub Partner</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Primary Service Coverage Zone</span>
                  <p className="text-sm font-black text-slate-900">{editFormData.serviceArea}</p>
                  <p className="text-[11px] text-slate-500">GPS Geo-fenced Incident Notification Grid</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Registered Response Vehicle</span>
                  <p className="text-sm font-black text-slate-900">{editFormData.vehicle}</p>
                  <p className="text-[11px] text-emerald-700 font-bold">Equipped with Trauma First-Aid</p>
                </div>
              </div>

              {/* Emergency Equipment Check */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Verified Onboard Rescue Equipment
                </h4>
                <div className="flex flex-wrap gap-2 text-xs">
                  {['Canine Muzzle & Restraint Loop', 'Cat Transport Hard Crate', 'Bird Rescue Towel & Hood', 'Digital Animal Thermometer', 'Splints & Antiseptic Spray', 'Reflective Night Bands'].map((gear, idx) => (
                    <span key={idx} className="bg-teal-50 border border-teal-200 text-teal-900 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-teal-700" />
                      <span>{gear}</span>
                    </span>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            /* CITIZEN SPECIFIC VIEW (ADOPTIONS & REPORTS) */
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 font-heading flex items-center gap-2">
                  <HeartHandshake className="w-5 h-5 text-emerald-700" />
                  <span>Citizen Adoption & Rescue Impact Hub</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Track your listed animals, adoption enquiries received from loving adopters, and applications sent.
                </p>
              </div>

              {/* Integrated Adoption History Component */}
              <AdoptionProfileSection />

            </div>
          )}

        </motion.div>
      )}

      {/* 7. TAB 4: EDIT PROFILE DETAILS FORM */}
      {activeTab === 'edit' && (
        <motion.div
          key="profile-tab-edit"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-6"
        >
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 font-heading">
              Edit Profile & Preferences
            </h3>
            <p className="text-xs text-slate-500">
              Update your name, contact phone, operating zone, and choose an illustrated avatar.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            
            {/* Avatar Picker */}
            <div>
              <label className="block text-slate-700 font-bold mb-2 uppercase text-[10px] tracking-wider">
                Select Your Avatar
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, avatarEmoji: av.emoji })}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      editFormData.avatarEmoji === av.emoji
                        ? 'bg-emerald-50 border-emerald-600 scale-105 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-2xl block mb-1">{av.emoji}</span>
                    <span className="text-[10px] font-bold text-slate-700 block truncate">{av.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.displayName}
                  onChange={(e) => setEditFormData({ ...editFormData, displayName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Contact Phone Number</label>
                <input
                  type="tel"
                  required
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                />
              </div>
            </div>

            {/* Organization & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Organization / Shelter / Group</label>
                <input
                  type="text"
                  value={editFormData.organization}
                  onChange={(e) => setEditFormData({ ...editFormData, organization: e.target.value })}
                  placeholder="e.g. Wildlife Rescue / Citizen Safeguard"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">City & Primary Operating Area</label>
                <input
                  type="text"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  placeholder="e.g. Indiranagar, Bangalore"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                />
              </div>
            </div>

            {/* Bio */}
            <div>
              <label className="block text-slate-700 font-bold mb-1">Bio / Animal Welfare Philosophy</label>
              <textarea
                rows={3}
                value={editFormData.bio}
                onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                placeholder="Share your passion for animal rescue and helping the community..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
              />
            </div>

            {/* Rescuer specific fields */}
            {isRescuer && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Emergency Dispatch Zones</label>
                  <input
                    type="text"
                    value={editFormData.serviceArea}
                    onChange={(e) => setEditFormData({ ...editFormData, serviceArea: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Rescue Vehicle & Equipment</label>
                  <input
                    type="text"
                    value={editFormData.vehicle}
                    onChange={(e) => setEditFormData({ ...editFormData, vehicle: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {/* Submit & Cancel */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('rewards')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-xl shadow-md transition-all active:scale-95"
              >
                Save Changes
              </button>
            </div>

          </form>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Logout / Switch Role Action Card */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <h4 className="text-xs font-black text-slate-800">Account Session</h4>
          <p className="text-[11px] text-slate-400">Signed in as {user.email} ({user.role})</p>
        </div>

        <button
          onClick={logout}
          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out (Switch Role)</span>
        </button>
      </div>

    </div>
  );
}

