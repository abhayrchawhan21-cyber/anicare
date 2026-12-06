import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { 
  subscribeToAdoptionListings, 
  subscribeToAdoptionEnquiries,
  calculateAdoptionStats,
  markAsAdopted
} from '../../services/adoptionService';
import { calculateDistanceKm } from '../../services/dbService';
import AnimalDetailsModal from './AnimalDetailsModal';
import ListAnimalModal from './ListAnimalModal';
import { CountUpNumber, SkeletonCard, EASE_SMOOTH } from '../Motion/MotionPrimitives';
import confetti from 'canvas-confetti';
import { 
  Heart, 
  HeartHandshake, 
  PlusCircle, 
  MapPin, 
  ShieldCheck, 
  ChevronRight, 
  SlidersHorizontal, 
  Navigation, 
  Search, 
  Sparkles,
  ArrowUpDown,
  Home,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Phone,
  User,
  Tag
} from 'lucide-react';

const CATEGORIES = [
  { id: 'All', label: 'All Pets', emoji: '🐾' },
  { id: 'Dog', label: 'Dogs', emoji: '🐶' },
  { id: 'Cat', label: 'Cats', emoji: '🐱' },
  { id: 'Bird', label: 'Birds', emoji: '🦜' },
  { id: 'Squirrel', label: 'Squirrels', emoji: '🐿️' },
  { id: 'Cow', label: 'Cows', emoji: '🐮' },
  { id: 'Other', label: 'Others', emoji: '🐰' }
];

const AGE_ORDER = {
  'Baby': 1,
  'Young': 2,
  'Adult': 3,
  'Senior': 4
};

export default function AdoptionHome({ onOpenReportModal }) {
  const { user } = useAuth();

  // Real-time Firestore state
  const [allListings, setAllListings] = useState([]);
  const [allEnquiries, setAllEnquiries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Sorting
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState('recent'); // 'recent' | 'nearest' | 'age'
  const [searchQuery, setSearchQuery] = useState('');
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('anicare_fav_pets') || '[]');
    } catch (e) {
      return [];
    }
  });

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('anicare_fav_pets', JSON.stringify(next));
      } catch (err) {}
      return next;
    });
  };

  // Modals state
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [isListModalOpen, setIsListModalOpen] = useState(false);

  // Geolocation state for distance calculation
  const [userLocation, setUserLocation] = useState(null); // { lat, lng }
  const [locationPermission, setLocationPermission] = useState('prompt'); // 'prompt' | 'granted' | 'denied'

  // Subscribe to real data
  useEffect(() => {
    setIsLoading(true);
    const unsubListings = subscribeToAdoptionListings((listings) => {
      setAllListings(listings);
      setIsLoading(false);
    });

    const unsubEnquiries = subscribeToAdoptionEnquiries((enquiries) => {
      setAllEnquiries(enquiries);
    });

    return () => {
      unsubListings && unsubListings();
      unsubEnquiries && unsubEnquiries();
    };
  }, []);

  // Request user GPS location for real Haversine distance
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
          setLocationPermission('granted');
        },
        (err) => {
          console.warn("User geolocation not active or denied:", err.message);
          setLocationPermission('denied');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  // Calculate real-time stats strictly from Firebase records
  const stats = useMemo(() => {
    return calculateAdoptionStats(allListings, allEnquiries);
  }, [allListings, allEnquiries]);

  // Public adoption listings (Available pets - once confirmed adopted, they disappear!)
  const availablePublicListings = useMemo(() => {
    return allListings.filter((item) => {
      // Exclude if explicitly rejected
      if (item.approvalStatus === 'Rejected' || item.adoptionStatus === 'Rejected') return false;
      // Exclude once confirmed adopted
      if (item.adoptionStatus === 'Adopted') return false;
      return true;
    });
  }, [allListings]);

  // Quick action: Confirm Adoption directly from list or card
  const handleQuickConfirmAdoption = async (animal) => {
    if (window.confirm(`Confirm adoption for ${animal.animalName}? This will record them as happily adopted, update statistics, and remove them from the active adopt list.`)) {
      try {
        await markAsAdopted(animal.id || animal.listingId, user?.displayName || 'Caregiver');
        try {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch (e) {}
      } catch (err) {
        alert("Failed to confirm adoption: " + err.message);
      }
    }
  };

  // Filter & Sort listings
  const filteredAndSortedListings = useMemo(() => {
    let result = availablePublicListings;

    // Category filter
    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Other') {
        result = result.filter(item => {
          const cat = (item.animalCategory || '').toLowerCase();
          return cat === 'other' || (!['dog', 'cat', 'bird', 'squirrel', 'cow'].includes(cat));
        });
      } else {
        result = result.filter(
          item => (item.animalCategory || '').toLowerCase() === selectedCategory.toLowerCase()
        );
      }
    }

    // Search query filter (name or location or description)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        item => (item.animalName && item.animalName.toLowerCase().includes(q)) ||
                (item.location && item.location.toLowerCase().includes(q)) ||
                (item.description && item.description.toLowerCase().includes(q))
      );
    }

    // Attach calculated distance if coordinates are available
    result = result.map((item) => {
      let distanceKm = null;
      if (userLocation && item.latitude && item.longitude) {
        distanceKm = calculateDistanceKm(
          userLocation.lat,
          userLocation.lng,
          item.latitude,
          item.longitude
        );
      }
      return {
        ...item,
        distanceKm
      };
    });

    // Sort
    result.sort((a, b) => {
      if (sortOption === 'nearest') {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      }
      if (sortOption === 'age') {
        const orderA = AGE_ORDER[a.ageGroup] || 99;
        const orderB = AGE_ORDER[b.ageGroup] || 99;
        return orderA - orderB;
      }
      // Default: 'recent'
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    return result;
  }, [availablePublicListings, selectedCategory, searchQuery, sortOption, userLocation]);

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      
      {/* 1. TOP HEADER & PROMOTIONAL BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-slate-900 font-heading tracking-tight">
              Adopt
            </h1>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-200">
              {stats.totalAvailable} Available
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse verified rescue animals seeking compassionate forever families
          </p>
        </div>

        {/* Prominent Green 'List an Animal' Action Button */}
        <button
          onClick={() => setIsListModalOpen(true)}
          className="px-5 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-emerald-900/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 group transform active:scale-95"
        >
          <PlusCircle className="w-4 h-4 text-emerald-300 group-hover:rotate-90 transition-transform" />
          <span>List an Animal</span>
        </button>
      </div>

      {/* 2. GREEN PROMOTIONAL BANNER (ANIMALS FOUND HOMES) */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white rounded-3xl p-5 sm:p-6 shadow-md border border-emerald-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-emerald-700/70 border border-emerald-500/40 text-emerald-100 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            <Heart className="w-3 h-3 text-red-400 fill-red-400" />
            <span>AniCare Forever Home Grid</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white">
            {stats.totalAdopted > 0 
              ? `${stats.totalAdopted} Animals Have Found Homes!`
              : "Help Animals Find Their Forever Home"}
          </h2>
          <p className="text-xs text-emerald-100/90 max-w-xl">
            Every adoption saves two lives: the animal you adopt and the street animal given emergency shelter in its place.
          </p>
        </div>

        <div className="relative z-10 shrink-0 flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20 text-center min-w-[100px]">
            <span className="block text-2xl font-extrabold text-amber-300">
              <CountUpNumber value={stats.totalAdopted} duration={0.8} />
            </span>
            <span className="block text-[10px] font-semibold text-emerald-100 uppercase">Adopted</span>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20 text-center min-w-[100px]">
            <span className="block text-2xl font-extrabold text-white">
              <CountUpNumber value={stats.totalAvailable} duration={0.8} />
            </span>
            <span className="block text-[10px] font-semibold text-emerald-100 uppercase">Seeking Care</span>
          </div>
        </div>

        {/* Subtle decorative glow */}
        <div className="animate-orb-slow absolute -top-12 -right-12 w-48 h-48 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none"></div>
      </div>

      {/* 3. HORIZONTALLY SCROLLABLE CATEGORY PILLS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsFiltersExpanded((prev) => !prev)}
            className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-emerald-700 flex items-center gap-1.5 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Categories</span>
            <motion.span
              animate={{ rotate: isFiltersExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
              className="inline-flex"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </motion.span>
          </button>
          <span className="text-[11px] text-slate-500">
            Showing {filteredAndSortedListings.length} pets
          </span>
        </div>

        <AnimatePresence initial={false}>
          {isFiltersExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_SMOOTH }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  const categoryCount = cat.id === 'All' 
                    ? stats.totalAvailable 
                    : (stats.categoryBreakdown[cat.id] || 0);

                  return (
                    <motion.button
                      key={cat.id}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`relative px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 transition-colors ${
                        isSelected
                          ? 'text-white'
                          : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="adopt-category-pill"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 bg-emerald-800 rounded-2xl shadow-md shadow-emerald-900/20"
                        />
                      )}
                      <span className="relative z-10">{cat.emoji}</span>
                      <span className="relative z-10">{cat.label}</span>
                      <span className={`relative z-10 text-[10px] px-1.5 py-0.2 rounded-full ${
                        isSelected ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {categoryCount}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. SEARCH & SORT BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by animal name, area or breed..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-600 text-xs rounded-xl outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-emerald-700" />
          <span className="text-[11px] font-bold text-slate-500">Sort:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl px-3 py-2 outline-none cursor-pointer focus:border-emerald-600"
          >
            <option value="recent">Recently Added</option>
            <option value="nearest">Nearest First (GPS)</option>
            <option value="age">Age (Baby to Senior)</option>
          </select>
        </div>

      </div>

      {/* 5. ANIMAL LISTINGS CARDS (SCREENSHOT DESIGN) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      ) : filteredAndSortedListings.length === 0 ? (
        
        /* EMPTY STATE */
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-10 text-center space-y-4 border border-slate-200 shadow-sm max-w-lg mx-auto"
        >
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto shadow-inner">
            <HeartHandshake className="w-8 h-8 text-emerald-700" />
          </div>

          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 text-base font-heading">
              No Animals Currently Available in this Category
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
              There are currently no approved {selectedCategory !== 'All' ? selectedCategory.toLowerCase() + 's' : 'animals'} matching your criteria in the database.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
            >
              Reset Filters
            </button>
            <button
              onClick={() => setIsListModalOpen(true)}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" /> List an Animal
            </button>
          </div>
        </motion.div>

      ) : (
        /* ADOPTION CARDS GRID */
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
          {filteredAndSortedListings.map((animal, idx) => {
            const animalKey = animal.id || animal.listingId;
            const photoUrl = (Array.isArray(animal.imageUrls) && animal.imageUrls[0]) || animal.photoUrl || '';
            const distance = animal.distanceKm;
            const isFav = favoriteIds.includes(animalKey);

            return (
              <motion.div
                layout
                key={animalKey}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.24), ease: EASE_SMOOTH }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                onClick={() => setSelectedAnimal(animal)}
                className="bg-white rounded-3xl p-4 border border-slate-200 hover:border-emerald-300 shadow-xs hover:shadow-md transition-colors cursor-pointer group flex items-center gap-4 relative overflow-hidden"
              >
                {/* LEFT SIDE: ANIMAL PHOTOGRAPH */}
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={animal.animalName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                      <Heart className="w-6 h-6 text-slate-300" />
                    </div>
                  )}

                  {/* Animated Favorite Button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.78 }}
                    whileHover={{ scale: 1.12 }}
                    animate={{ scale: isFav ? [1, 1.25, 1] : 1 }}
                    transition={{ duration: 0.25 }}
                    onClick={(e) => toggleFavorite(e, animalKey)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs shadow flex items-center justify-center text-slate-600 hover:text-red-500 z-10"
                    title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                  >
                    <Heart className={`w-3.5 h-3.5 transition-colors ${isFav ? 'text-red-500 fill-red-500' : ''}`} />
                  </motion.button>

                  {/* Category Pill Over Photo */}
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold uppercase tracking-wider">
                    {animal.animalCategory}
                  </span>
                </div>

                {/* RIGHT SIDE: ANIMAL DETAILS */}
                <div className="flex-1 min-w-0 space-y-2">
                  
                  {/* Name, Demand Price & Age */}
                  <div className="flex items-start justify-between gap-1">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-extrabold text-slate-900 text-base font-heading group-hover:text-emerald-800 transition-colors truncate">
                          {animal.animalName}
                        </h3>
                        {/* DEMAND PRICE BADGE */}
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300 shadow-2xs">
                          🏷️ {animal.demandPrice || 'Negligible (₹0 - Free)'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {animal.ageGroup} • {animal.gender || 'Unknown'}
                      </p>
                    </div>

                    <div className="w-7 h-7 rounded-full bg-slate-50 group-hover:bg-emerald-100 text-slate-400 group-hover:text-emerald-800 flex items-center justify-center shrink-0 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Vaccination & Interested Adopters Badges */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {animal.vaccinationStatus === 'Vaccinated' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> Vaccinated
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                      <Heart className="w-2.5 h-2.5 text-red-500 fill-red-500" />
                      <span>{animal.enquiriesCount || 0} interested</span>
                    </span>
                  </div>

                  {/* DONOR PHONE NUMBER & DONOR ADDRESS BOX */}
                  <div className="bg-slate-50/90 p-2.5 rounded-2xl border border-slate-200/80 space-y-1.5 text-[11px]">
                    {/* Donor Contact Phone */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-slate-600 text-[10px] font-semibold flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        Donor: <strong className="text-slate-800 truncate max-w-[90px] sm:max-w-[120px]">{animal.donorName || animal.ownerName || 'Verified Donor'}</strong>
                      </span>
                      {(animal.donorPhone || animal.contactPhone || animal.ownerPhone) && (
                        <a
                          href={`tel:${animal.donorPhone || animal.contactPhone || animal.ownerPhone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300 flex items-center gap-1 shrink-0 transition-colors"
                          title="Call Donor Directly"
                        >
                          <Phone className="w-3 h-3 text-emerald-600" />
                          <span>{animal.donorPhone || animal.contactPhone || animal.ownerPhone}</span>
                        </a>
                      )}
                    </div>

                    {/* Donor Physical Address */}
                    <div className="flex items-center gap-1 text-slate-600 text-[11px] pt-1 border-t border-slate-200/60">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="truncate font-medium">{animal.donorAddress || animal.location || 'Bangalore'}</span>
                      {typeof distance === 'number' && (
                        <span className="font-mono text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded shrink-0 ml-auto">
                          {distance} km
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Action Button Row */}
                  <div className="flex items-center justify-end pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickConfirmAdoption(animal);
                      }}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 shadow-2xs group/btn"
                      title="Confirm adoption and remove animal from available list"
                    >
                      <CheckCircle2 className="w-3 h-3 text-amber-600 group-hover/btn:scale-110 transition-transform" />
                      <span>Confirm Adoption</span>
                    </button>
                  </div>

                </div>

              </motion.div>
            );
          })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* 6. MODALS */}
      {selectedAnimal && (
        <AnimalDetailsModal
          animal={selectedAnimal}
          isOpen={Boolean(selectedAnimal)}
          onClose={() => setSelectedAnimal(null)}
          userDistanceKm={selectedAnimal.distanceKm}
          onEnquirySubmitted={(enq) => {
            // Update local count immediately
            setSelectedAnimal({
              ...selectedAnimal,
              enquiriesCount: (selectedAnimal.enquiriesCount || 0) + 1
            });
          }}
        />
      )}

      {isListModalOpen && (
        <ListAnimalModal
          isOpen={isListModalOpen}
          onClose={() => setIsListModalOpen(false)}
          onListingCreated={(newListing) => {
            // New listing created
          }}
        />
      )}

    </div>
  );
}

