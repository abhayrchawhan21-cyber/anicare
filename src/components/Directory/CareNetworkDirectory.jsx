import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { subscribeToOrganizations, calculateDistanceKm } from '../../services/dbService';
import confetti from 'canvas-confetti';
import Leaderboard from '../Leaderboard/Leaderboard';
import { CountUpNumber, SkeletonCard, EASE_SMOOTH, VIEWPORT_ONCE } from '../Motion/MotionPrimitives';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Search, 
  Sparkles, 
  Navigation, 
  ExternalLink, 
  X, 
  Heart, 
  Award, 
  AlertCircle, 
  Plus, 
  Filter, 
  Compass, 
  ChevronRight,
  Flame,
  Trophy,
  Coins
} from 'lucide-react';

const CATEGORIES = [
  { id: 'All', label: 'All Centers', emoji: '🐾' },
  { id: 'Government Veterinary Hospital', label: 'Govt Hospitals', emoji: '🏛️' },
  { id: 'Rescue Center', label: 'Rescue Centers', emoji: '🚑' },
  { id: 'Pet Hospital', label: 'Pet Hospitals', emoji: '🏥' },
  { id: 'Animal Trust', label: 'Welfare Trusts', emoji: '🤝' },
  { id: 'Pharmacy', label: 'Pharmacies', emoji: '💊' }
];

export default function CareNetworkDirectory({ onOpenReportModal, onNavigateToAdopt }) {
  const [organizations, setOrganizations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Active Main Tab: 'bounties' | 'ranks' (Matching screenshot)
  const [activeMainTab, setActiveMainTab] = useState('bounties');

  // Category filter & search
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected organization for details modal
  const [selectedOrg, setSelectedOrg] = useState(null);

  // User GPS for real distance calculation
  const [userLocation, setUserLocation] = useState(null);

  // Gamified XP / Bounty State
  const [claimedBounties, setClaimedBounties] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('anicare_claimed_bounties') || '{}');
    } catch (e) {
      return {};
    }
  });

  const [totalXP, setTotalXP] = useState(() => {
    try {
      return parseInt(localStorage.getItem('anicare_user_xp') || '120', 10);
    } catch (e) {
      return 120;
    }
  });

  // Real-time subscription to organizations in database
  useEffect(() => {
    setIsLoading(true);
    const unsubscribe = subscribeToOrganizations((data) => {
      setOrganizations(data);
      setIsLoading(false);
    });
    return () => unsubscribe && unsubscribe();
  }, []);

  // Request browser geolocation for real distance
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => {
          console.warn("GPS location not active or denied:", err.message);
          // Default center near Central Bangalore if GPS is denied
          setUserLocation({ lat: 12.9716, lng: 77.5946 });
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  }, []);

  // Calculate real distance for every organization
  const orgsWithDistance = useMemo(() => {
    return organizations.map((org) => {
      let distanceKm = null;
      if (userLocation && org.latitude && org.longitude) {
        distanceKm = calculateDistanceKm(
          userLocation.lat,
          userLocation.lng,
          org.latitude,
          org.longitude
        );
      }
      return {
        ...org,
        distanceKm: typeof distanceKm === 'number' ? distanceKm : 4.5
      };
    });
  }, [organizations, userLocation]);

  // Filter and sort listings
  const filteredOrgs = useMemo(() => {
    let result = orgsWithDistance;

    if (selectedCategory !== 'All') {
      result = result.filter(o => o.type === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(o => 
        (o.name && o.name.toLowerCase().includes(q)) ||
        (o.address && o.address.toLowerCase().includes(q)) ||
        (o.categoryLabel && o.categoryLabel.toLowerCase().includes(q)) ||
        (o.type && o.type.toLowerCase().includes(q)) ||
        (o.facilities && o.facilities.some(f => f.toLowerCase().includes(q)))
      );
    }

    // Sort nearest first
    return [...result].sort((a, b) => (a.distanceKm || 99) - (b.distanceKm || 99));
  }, [orgsWithDistance, selectedCategory, searchQuery]);

  // Handle claiming verification bounty XP
  const handleClaimBounty = (org, e) => {
    e.stopPropagation();
    if (claimedBounties[org.id]) return;

    const points = org.bountyPoints || 20;
    const nextXP = totalXP + points;
    const nextClaimed = { ...claimedBounties, [org.id]: true };

    setTotalXP(nextXP);
    setClaimedBounties(nextClaimed);
    localStorage.setItem('anicare_user_xp', nextXP.toString());
    localStorage.setItem('anicare_claimed_bounties', JSON.stringify(nextClaimed));

    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (e) {}
  };

  // Helper function to pick icon and background matching the screenshot
  const getCategoryTheme = (type) => {
    switch (type) {
      case 'Government Veterinary Hospital':
        return {
          iconBg: 'bg-emerald-600',
          iconText: 'text-white',
          iconEmoji: '🏛️',
          badgeText: 'Govt Hospital',
          progressColor: 'bg-emerald-500'
        };
      case 'Pet Hospital':
        return {
          iconBg: 'bg-sky-500', // Blue matching Sudheeksha Pet Hospital in screenshot
          iconText: 'text-white',
          iconEmoji: '✚',
          badgeText: 'Clinic',
          progressColor: 'bg-red-500' // Red progress bar matching screenshot
        };
      case 'Pharmacy':
        return {
          iconBg: 'bg-purple-600', // Purple matching VETONEX & Sharavet in screenshot
          iconText: 'text-white',
          iconEmoji: '💊',
          badgeText: 'Pharmacy',
          progressColor: 'bg-red-500' // Red progress bar matching screenshot
        };
      case 'Rescue Center':
        return {
          iconBg: 'bg-teal-700', // Green matching CARE & Wildlife Rescue in screenshot
          iconText: 'text-white',
          iconEmoji: '🚑',
          badgeText: 'Rescue Center',
          progressColor: 'bg-amber-500' // Orange progress bar matching screenshot
        };
      case 'Animal Trust':
      default:
        return {
          iconBg: 'bg-emerald-700', // Green matching Friend For Animal Trust in screenshot
          iconText: 'text-white',
          iconEmoji: '🐾',
          badgeText: 'Shelter',
          progressColor: 'bg-amber-500' // Orange progress bar matching screenshot
        };
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      
      {/* 1. TOP HEADER & SCREEN TITLE (SCREENSHOT DESIGN) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight">
                Mission Center
              </h1>
              <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-200">
                {organizations.length} Verified Facilities
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Earn XP by healing community data • 24x7 Government & Pet Hospitals, Rescues & Trusts
            </p>
          </div>

          {/* Gamified Community XP Pill */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-emerald-50 px-4 py-2.5 rounded-2xl border border-amber-200 shadow-2xs self-start sm:self-auto"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow">
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[10px] font-bold text-slate-500 uppercase">Community XP</span>
              <span className="block text-sm font-black text-slate-900 font-mono">
                <CountUpNumber value={totalXP} suffix=" XP" duration={0.7} />
              </span>
            </div>
          </motion.div>
        </div>

        {/* TOP TABS: BOUNTIES & RANKS (IDENTICAL TO SCREENSHOT) */}
        <div className="grid grid-cols-2 border-b border-slate-200 text-xs font-black uppercase tracking-wider pt-2">
          <button
            onClick={() => setActiveMainTab('bounties')}
            className={`relative pb-3 flex items-center justify-center gap-2 transition-colors ${
              activeMainTab === 'bounties'
                ? 'text-emerald-800'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Compass className="w-4 h-4 text-emerald-600" />
            <span>BOUNTIES</span>
            {activeMainTab === 'bounties' && (
              <motion.span
                layoutId="mission-center-tab"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
              />
            )}
          </button>

          <button
            onClick={() => setActiveMainTab('ranks')}
            className={`relative pb-3 flex items-center justify-center gap-2 transition-colors ${
              activeMainTab === 'ranks'
                ? 'text-emerald-800'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>RANKS / 24x7 UNITS</span>
            {activeMainTab === 'ranks' && (
              <motion.span
                layoutId="mission-center-tab"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700"
              />
            )}
          </button>
        </div>
      </div>

      {/* 2. CATEGORY FILTER PILLS & SEARCH BAR (ONLY IN BOUNTIES VIEW) */}
      {activeMainTab === 'bounties' && (
        <>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = cat.id === 'All' 
                ? organizations.length 
                : organizations.filter(o => o.type === cat.id).length;

              return (
                <motion.button
                  key={cat.id}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`relative px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 transition-colors ${
                    isSelected
                      ? 'text-white'
                      : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="directory-cat-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-emerald-800 rounded-2xl shadow-md shadow-emerald-900/20"
                    />
                  )}
                  <span className="relative z-10">{cat.emoji}</span>
                  <span className="relative z-10">{cat.label}</span>
                  <span className={`relative z-10 text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* 3. SEARCH BAR */}
          <div className="relative bg-white p-2.5 rounded-2xl border border-slate-200 shadow-2xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-4.5 top-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by hospital name, area (Hebbal, HSR, Indiranagar, etc.) or service..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-600 text-xs rounded-xl outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-3.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </>
      )}

      {/* 4. MAIN VIEW: BOUNTIES / DIRECTORY LIST (PIXEL-PERFECT FROM SCREENSHOT) */}
      {activeMainTab === 'bounties' ? (
        <div className="space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
            </div>
          ) : filteredOrgs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-10 text-center space-y-3 border border-slate-200"
            >
              <p className="font-bold text-slate-700">No centers found matching your query.</p>
              <button
                onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                className="px-4 py-2 bg-emerald-800 text-white font-bold text-xs rounded-xl"
              >
                Reset Filters
              </button>
            </motion.div>
          ) : (
            filteredOrgs.map((org, idx) => {
              const theme = getCategoryTheme(org.type);
              const isClaimed = Boolean(claimedBounties[org.id]);
              const points = org.bountyPoints || 25;
              const progress = org.progressPercent || 35;

              return (
                <motion.div
                  key={org.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.035, 0.2), ease: EASE_SMOOTH }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  onClick={() => setSelectedOrg(org)}
                  className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 hover:border-emerald-300 shadow-xs hover:shadow-md transition-colors cursor-pointer group space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    
                    {/* Left Icon with Colored Square & Subtitle */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className={`w-12 h-12 rounded-2xl ${theme.iconBg} ${theme.iconText} flex items-center justify-center font-bold text-xl shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                        {theme.iconEmoji}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-extrabold text-slate-900 text-base font-heading group-hover:text-emerald-800 transition-colors truncate">
                          {org.name}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                          <span>{org.categoryLabel || theme.badgeText}</span>
                          <span>•</span>
                          <span className="font-semibold text-slate-700">{org.distanceKm} km away</span>
                        </p>
                      </div>
                    </div>

                    {/* Right Bounty Points Badge (Matching Screenshot) */}
                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleClaimBounty(org, e)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black transition-all ${
                          isClaimed
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 shadow-2xs hover:scale-105 active:scale-95'
                        }`}
                        title={isClaimed ? "Verified & Claimed!" : "Click to claim bounty XP by verifying info"}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-400 text-slate-950 text-[9px] flex items-center justify-center font-bold">
                          🪙
                        </span>
                        <span>{isClaimed ? '✓ Claimed' : `+${points}`}</span>
                      </button>
                    </div>

                  </div>

                  {/* Horizontal Progress Bar (Matching Screenshot Red/Orange/Green Bars) */}
                  <div className="space-y-1">
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${progress}%` }}
                        viewport={VIEWPORT_ONCE}
                        transition={{ duration: 0.7, ease: EASE_SMOOTH }}
                        className={`h-full rounded-full ${theme.progressColor}`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                      <span className="truncate max-w-[200px]">{org.address}</span>
                      <span className="font-mono">{progress}%</span>
                    </div>
                  </div>

                  {/* Quick Action Buttons Strip */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${org.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl border border-emerald-200 flex items-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{org.phone}</span>
                      </a>

                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${org.latitude},${org.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold rounded-xl border border-slate-200 hidden sm:flex items-center gap-1"
                      >
                        <Navigation className="w-3.5 h-3.5 text-slate-500" />
                        <span>Directions</span>
                      </a>
                    </div>

                    <span className="text-[11px] font-bold text-emerald-700 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      <span>View Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                </motion.div>
              );
            })
          )}
        </div>
      ) : (
        /* 5. TAB 2: RESCUE LEADERBOARD SYSTEM (MATCHING SCREENSHOT) */
        <div className="space-y-6 animate-fade-in">
          <Leaderboard onBack={() => setActiveMainTab('bounties')} />

          {/* 24x7 Emergency Units Quick Directory */}
          <div className="pt-6 border-t border-slate-200 space-y-4 max-w-md mx-auto">
            <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white rounded-3xl p-5 shadow-md border border-emerald-700/50 space-y-1">
              <span className="inline-flex items-center gap-1.5 bg-emerald-800 text-emerald-200 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">
                <Flame className="w-3 h-3 text-amber-400" />
                Rapid 24x7 Emergency Grid
              </span>
              <h3 className="text-base font-black font-heading">
                Top 24x7 Response Units
              </h3>
              <p className="text-[11px] text-emerald-100/80">
                Verified high-readiness animal ambulances & trauma units in Bangalore.
              </p>
            </div>

            <div className="space-y-2.5">
              {orgsWithDistance
                .filter(o => o.operatingHours?.includes('24') || o.facilities?.some(f => f.includes('24x7') || f.includes('Emergency')))
                .slice(0, 5)
                .map((org, rankIdx) => (
                  <div
                    key={org.id}
                    onClick={() => setSelectedOrg(org)}
                    className="bg-white rounded-2xl p-3 border border-slate-200 hover:border-emerald-300 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-2xs ${
                        rankIdx === 0 ? 'bg-amber-400 text-slate-950' : rankIdx === 1 ? 'bg-slate-300 text-slate-800' : rankIdx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        #{rankIdx + 1}
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-extrabold text-slate-900 text-xs font-heading truncate">
                          {org.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-medium truncate">
                          {org.type} • {org.distanceKm} km away
                        </p>
                      </div>
                    </div>

                    <a
                      href={`tel:${org.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-[11px] rounded-lg shadow-2xs shrink-0 flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. DETAILS MODAL */}
      <AnimatePresence>
        {selectedOrg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.25, ease: EASE_SMOOTH }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 text-slate-800 space-y-4 p-6 sm:p-7"
            >
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${getCategoryTheme(selectedOrg.type).iconBg} text-white flex items-center justify-center font-bold text-xl shadow`}>
                  {getCategoryTheme(selectedOrg.type).iconEmoji}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                    {selectedOrg.type}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 font-heading mt-1">
                    {selectedOrg.name}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrg(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Address & Hours */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">{selectedOrg.address}</span>
                  <span className="block text-slate-500 text-[11px] mt-0.5">Approx. {selectedOrg.distanceKm} km from your location</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-200 text-emerald-900 font-semibold">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{selectedOrg.operatingHours}</span>
              </div>
            </div>

            {/* Description */}
            {selectedOrg.description && (
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  About Facility
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedOrg.description}
                </p>
              </div>
            )}

            {/* Facilities & Services Tags */}
            {Array.isArray(selectedOrg.facilities) && selectedOrg.facilities.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Available Medical & Rescue Capabilities
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedOrg.facilities.map((fac, idx) => (
                    <span 
                      key={idx}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{fac}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <a
                href={`tel:${selectedOrg.phone}`}
                className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <Phone className="w-4 h-4" />
                <span>Call {selectedOrg.phone}</span>
              </a>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedOrg.latitude},${selectedOrg.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <Navigation className="w-4 h-4 text-emerald-700" />
                <span>Get GPS Directions</span>
              </a>
            </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

