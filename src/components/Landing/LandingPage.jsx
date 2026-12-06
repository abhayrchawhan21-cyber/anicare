import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { subscribeToAdoptionListings } from '../../services/adoptionService';
import { subscribeToCases, subscribeToRescuers } from '../../services/dbService';
import AnimalDetailsModal from '../Adoption/AnimalDetailsModal';
import Footer from '../Footer';
import heroAsset from '../../assets/hero.png';
import {
  EASE_SMOOTH,
  RevealSection,
  StaggerContainer,
  StaggerItem,
  StaggeredWords,
  CountUpNumber
} from '../Motion/MotionPrimitives';
import {
  HeartHandshake,
  PawPrint,
  AlertCircle,
  Heart,
  MapPin,
  ShieldCheck,
  Navigation,
  Activity,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  LogIn,
  Menu,
  X,
  Stethoscope,
  Users,
  Clock,
  Tag
} from 'lucide-react';

export default function LandingPage({ onNavigateToLogin, onOpenReportModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [featuredPets, setFeaturedPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [likedIds, setLikedIds] = useState({});
  const [casesCount, setCasesCount] = useState(6);
  const [rescuersCount, setRescuersCount] = useState(4);
  const [adoptedCount, setAdoptedCount] = useState(0);

  // Subtle hero scroll parallax
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const floatingCardsY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  useEffect(() => {
    const unsubAdoptions = subscribeToAdoptionListings((listings) => {
      const available = listings.filter(
        (l) => l.approvalStatus === 'Approved' && l.adoptionStatus !== 'Adopted'
      );
      setFeaturedPets(available.slice(0, 6));
      setAdoptedCount(listings.filter((l) => l.adoptionStatus === 'Adopted').length);
    });
    const unsubCases = subscribeToCases((cases) => {
      setCasesCount(cases.length);
    });
    const unsubRescuers = subscribeToRescuers((rescuers) => {
      setRescuersCount(rescuers.filter((r) => r.status === 'Approved').length);
    });

    return () => {
      unsubAdoptions && unsubAdoptions();
      unsubCases && unsubCases();
      unsubRescuers && unsubRescuers();
    };
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleFavorite = (id, e) => {
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalRescuedStat = 1480 + casesCount;
  const activeRescuersStat = 82 + rescuersCount;
  const totalAdoptedStat = 640 + adoptedCount;
  const totalReportsStat = 1920 + casesCount;

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#10192D]">
      {/* 1. NAVIGATION BAR */}
      <header className="sticky top-0 z-40 glass-surface border-b border-[#E5E9EC] shadow-2xs">
        <div className="container mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-3 text-left group"
          >
            <motion.div
              whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
              transition={{ duration: 0.35 }}
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#07865F] to-[#006B63] flex items-center justify-center text-white shadow-md shadow-[#07865F]/20"
            >
              <HeartHandshake className="w-6 h-6" />
            </motion.div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-[#10192D] font-heading">
                  AniCare
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#CFF7E8] text-[#006B63] border border-[#07865F]/20">
                  Live Grid
                </span>
              </div>
              <p className="text-[11px] font-semibold text-[#667085] tracking-wide">
                Locate • Report • Rescue
              </p>
            </div>
          </button>

          {/* Desktop Navigation with animated underline */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#EFF3F7] p-1 rounded-2xl border border-[#E5E9EC]">
            {[
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'adoption', label: 'Adoption' },
              { id: 'contact', label: 'Contact' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="nav-link-underline px-4 py-2 rounded-xl text-xs font-bold text-[#667085] hover:text-[#10192D] hover:bg-white transition-all"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => onNavigateToLogin && onNavigateToLogin()}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#EFF3F7] text-[#10192D] border border-[#E5E9EC] font-bold text-xs transition-all flex items-center gap-1.5 shadow-2xs"
            >
              <LogIn className="w-4 h-4 text-[#07865F]" />
              <span>Login</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onOpenReportModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white font-bold text-xs shadow-md shadow-[#07865F]/20 transition-all flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4 text-[#CFF7E8]" />
              <span>Emergency Report</span>
            </motion.button>
          </div>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-[#EFF3F7] text-[#10192D]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
              className="lg:hidden bg-white border-t border-[#E5E9EC] px-4 py-4 space-y-3 overflow-hidden"
            >
              <div className="flex flex-col gap-1">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About AniCare' },
                  { id: 'how-it-works', label: 'How It Works' },
                  { id: 'adoption', label: 'Featured Adoption' },
                  { id: 'contact', label: 'Contact & Hotlines' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="text-left px-3 py-2.5 rounded-xl text-sm font-bold text-[#10192D] hover:bg-[#D8FAF3]/60 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E9EC]">
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onNavigateToLogin(); }}
                  className="py-2.5 rounded-xl bg-[#EFF3F7] text-[#10192D] font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-4 h-4 text-[#07865F]" /> Login
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onOpenReportModal(); }}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-[#07865F] to-[#006B63] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <AlertCircle className="w-4 h-4" /> Emergency Report
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. HERO SECTION (Word-by-word heading, scroll parallax, floating cards) */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-[#FAFAF8] via-[#D8FAF3]/45 to-[#CFF7E8]/60 border-b border-[#E5E9EC]"
      >
        {/* Slowly animated decorative background elements */}
        <div className="animate-orb-slow absolute -top-24 -right-24 w-96 h-96 bg-[#07865F]/12 rounded-full blur-3xl pointer-events-none" />
        <div
          className="animate-orb-slow absolute -bottom-32 -left-24 w-96 h-96 bg-[#006B63]/12 rounded-full blur-3xl pointer-events-none"
          style={{ animationDelay: '-4s' }}
        />

        <div className="container mx-auto px-4 lg:px-8 py-14 lg:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E9EC] shadow-2xs text-xs font-extrabold text-[#006B63]"
              >
                <span className="w-2 h-2 rounded-full bg-[#07865F] animate-ping" />
                <span>24×7 Urban Wildlife & Street Animal Emergency Network</span>
              </motion.div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-black font-heading text-[#10192D] tracking-tight leading-[1.08]">
                <StaggeredWords text="Every Life Matters." delayStart={0.08} />
                <br />
                <StaggeredWords
                  text="Every Rescue Counts."
                  delayStart={0.28}
                  className="bg-gradient-to-r from-[#07865F] to-[#006B63] bg-clip-text text-transparent"
                />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.32, ease: EASE_SMOOTH }}
                className="text-base sm:text-lg text-[#667085] leading-relaxed max-w-xl font-normal"
              >
                AniCare connects compassionate citizens with certified rescue responders, veterinary hospitals, and animal sanctuaries. Pinpoint GPS incidents in seconds, trigger instant AI-triaged dispatches, and give rescued animals a second chance at life.
              </motion.p>

              {/* Hero CTAs with smooth entrance & press feedback */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.42, ease: EASE_SMOOTH }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1"
              >
                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onOpenReportModal}
                  className="px-6 py-4 rounded-2xl bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white font-extrabold text-sm shadow-xl shadow-[#07865F]/25 transition-shadow flex items-center justify-center gap-2.5 group"
                >
                  <AlertCircle className="w-5 h-5 text-[#CFF7E8] group-hover:scale-110 transition-transform" />
                  <span>Report an Injured Animal</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </motion.button>

                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => scrollToSection('adoption')}
                  className="px-6 py-4 rounded-2xl bg-white hover:bg-[#D8FAF3]/60 text-[#10192D] border border-[#E5E9EC] font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 group"
                >
                  <Heart className="w-4 h-4 text-[#07865F] fill-[#CFF7E8] group-hover:scale-110 transition-transform" />
                  <span>Explore Adoption</span>
                </motion.button>
              </motion.div>

              {/* Trust Badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.52 }}
                className="pt-4 flex flex-wrap items-center gap-5 text-xs font-semibold text-[#667085]"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#07865F]" /> Live GPS Location Pinning
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#07865F]" /> Verified Rescuer Network
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#07865F]" /> Zero-Fee Community Adoptions
                </span>
              </motion.div>
            </div>

            {/* Hero Visual with Scroll Parallax & Gentle Floating Cards */}
            <div className="lg:col-span-6 relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.2, ease: EASE_SMOOTH }}
                style={{ y: heroImageY }}
                className="relative rounded-[2rem] overflow-hidden border-4 border-white shadow-2xl bg-[#10192D] aspect-[4/3] group"
              >
                <img
                  src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85"
                  onError={(e) => { e.currentTarget.src = heroAsset; }}
                  alt="Rescued happy street dogs receiving compassionate care"
                  className="w-full h-full object-cover animate-float-slow group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10192D]/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs">
                  <span className="px-3 py-1.5 rounded-xl bg-[#10192D]/80 backdrop-blur-md font-bold flex items-center gap-1.5 border border-white/15">
                    <MapPin className="w-3.5 h-3.5 text-[#CFF7E8]" /> Rapid Dispatch Grid Active
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onNavigateToLogin && onNavigateToLogin()}
                    className="px-3 py-1.5 rounded-xl bg-[#07865F] hover:bg-[#006B63] text-white font-bold shadow transition-colors"
                  >
                    Open Portal →
                  </motion.button>
                </div>
              </motion.div>

              {/* Floating Card 1: Animals Rescued */}
              <motion.div
                initial={{ opacity: 0, x: -20, y: -10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.45, delay: 0.45, ease: EASE_SMOOTH }}
                style={{ y: floatingCardsY }}
                className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-[#E5E9EC] absolute -top-5 -left-4 animate-float-slow"
              >
                <div className="w-10 h-10 rounded-xl bg-[#CFF7E8] text-[#07865F] flex items-center justify-center">
                  <PawPrint className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667085]">
                    Animals Rescued
                  </span>
                  <span className="block text-base font-black text-[#10192D]">
                    {totalRescuedStat.toLocaleString()}+ Saved
                  </span>
                </div>
              </motion.div>

              {/* Floating Card 2: Active Rescuers */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.55, ease: EASE_SMOOTH }}
                style={{ y: floatingCardsY }}
                className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-[#E5E9EC] absolute top-1/3 -right-5"
              >
                <div className="w-10 h-10 rounded-xl bg-[#D8FAF3] text-[#006B63] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667085]">
                    Active Rescuers
                  </span>
                  <span className="block text-base font-black text-[#10192D]">
                    {activeRescuersStat}+ Verified
                  </span>
                </div>
              </motion.div>

              {/* Floating Card 3: Successful Adoptions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.65, ease: EASE_SMOOTH }}
                style={{ y: floatingCardsY }}
                className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-[#E5E9EC] absolute -bottom-5 left-8"
              >
                <div className="w-10 h-10 rounded-xl bg-[#07865F] text-white flex items-center justify-center">
                  <Heart className="w-5 h-5 fill-white" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667085]">
                    Successful Adoptions
                  </span>
                  <span className="block text-base font-black text-[#10192D]">
                    {totalAdoptedStat}+ Homes
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT & ANIMATED IMPACT STATISTICS */}
      <section id="about" className="py-16 bg-white border-b border-[#E5E9EC]">
        <div className="container mx-auto px-4 lg:px-8 space-y-12">
          <RevealSection className="max-w-3xl mx-auto text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D8FAF3] text-[#006B63] text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Real-World Rescue Impact
            </span>
            <h2 className="text-3xl sm:text-4xl font-black font-heading text-[#10192D]">
              Bridging Compassion with Rapid Emergency Response
            </h2>
            <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
              Every injured street dog, trapped kitten, kite-string entangled bird, and stray calf deserves immediate care. AniCare unites citizens, ambulance volunteers, and veterinary centers on one seamless platform.
            </p>
          </RevealSection>

          <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                label: 'Animals Rescued',
                value: totalRescuedStat,
                suffix: '+',
                sub: 'Emergency field interventions',
                icon: PawPrint,
                bg: 'bg-[#CFF7E8]',
                color: 'text-[#07865F]'
              },
              {
                label: 'Active Rescuers',
                value: activeRescuersStat,
                suffix: '+',
                sub: 'Certified vets & volunteers',
                icon: ShieldCheck,
                bg: 'bg-[#D8FAF3]',
                color: 'text-[#006B63]'
              },
              {
                label: 'Successful Adoptions',
                value: totalAdoptedStat,
                suffix: '+',
                sub: 'Forever homes matched',
                icon: Heart,
                bg: 'bg-[#EFF3F7]',
                color: 'text-[#07865F]'
              },
              {
                label: 'Emergency Reports',
                value: totalReportsStat,
                suffix: '+',
                sub: 'GPS-tracked dispatches',
                icon: Activity,
                bg: 'bg-[#CFF7E8]',
                color: 'text-[#10192D]'
              }
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <StaggerItem key={idx}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                    className="bg-[#FAFAF8] rounded-3xl p-6 border border-[#E5E9EC] hover:border-[#07865F]/40 hover:shadow-lg transition-shadow space-y-3 h-full"
                  >
                    <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-3xl sm:text-4xl font-black font-heading text-[#10192D]">
                        <CountUpNumber value={stat.value} suffix={stat.suffix} />
                      </p>
                      <p className="text-sm font-extrabold text-[#10192D] mt-1">{stat.label}</p>
                      <p className="text-xs text-[#667085] mt-0.5">{stat.sub}</p>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-[#FAFAF8] border-b border-[#E5E9EC]">
        <div className="container mx-auto px-4 lg:px-8 space-y-12">
          <RevealSection className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#CFF7E8] text-[#006B63] text-xs font-extrabold uppercase tracking-wider">
              3-Step Emergency Protocol
            </span>
            <h2 className="text-3xl sm:text-4xl font-black font-heading text-[#10192D]">
              How AniCare Works
            </h2>
            <p className="text-sm sm:text-base text-[#667085]">
              From spotting an animal in distress to confirmed veterinary recovery in three coordinated steps.
            </p>
          </RevealSection>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8" staggerDelay={0.1}>
            {[
              {
                step: '01',
                title: 'Locate',
                subtitle: 'Report an injured or abandoned animal',
                desc: 'Snap a photo, confirm automatic device GPS coordinates, select urgency priority, and submit a verified alert in under 30 seconds.',
                icon: Navigation,
                badge: 'GPS & AI Triage'
              },
              {
                step: '02',
                title: 'Dispatch',
                subtitle: 'Connect with nearby rescue volunteers',
                desc: 'Proximity-matched rescuers and animal ambulances immediately receive the incident pin, photo, and street landmark notes.',
                icon: Users,
                badge: 'Real-Time Matching'
              },
              {
                step: '03',
                title: 'Rescue',
                subtitle: 'Track rescue progress and medical care',
                desc: 'Follow live 6-stage updates from responder assignment to on-site rescue, hospital treatment, and safe recovery.',
                icon: Stethoscope,
                badge: 'Live Case Timeline'
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.step}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                    className="bg-white rounded-3xl p-7 border border-[#E5E9EC] shadow-xs hover:shadow-xl transition-shadow flex flex-col justify-between space-y-6 relative overflow-hidden group h-full"
                  >
                    <div className="absolute top-5 right-6 text-5xl font-black font-heading text-[#EFF3F7] group-hover:text-[#D8FAF3] transition-colors select-none">
                      {item.step}
                    </div>
                    <div className="space-y-4 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#07865F] to-[#006B63] text-white flex items-center justify-center shadow-md shadow-[#07865F]/20 group-hover:scale-105 transition-transform">
                        <Icon className="w-7 h-7" />
                      </div>
                      <div>
                        <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D8FAF3] text-[#006B63]">
                          {item.badge}
                        </span>
                        <h3 className="text-2xl font-black font-heading text-[#10192D] mt-2">
                          {item.title}
                        </h3>
                        <p className="text-xs font-bold text-[#07865F] mt-0.5">{item.subtitle}</p>
                      </div>
                      <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 5. FEATURED ADOPTION SECTION */}
      <section id="adoption" className="py-16 lg:py-20 bg-white border-b border-[#E5E9EC]">
        <div className="container mx-auto px-4 lg:px-8 space-y-10">
          <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CFF7E8] text-[#006B63] text-xs font-extrabold uppercase tracking-wider">
                <Heart className="w-3.5 h-3.5 fill-[#07865F] text-[#07865F]" /> Give Them A Forever Home
              </span>
              <h2 className="text-3xl sm:text-4xl font-black font-heading text-[#10192D]">
                Featured Animals for Adoption
              </h2>
              <p className="text-sm text-[#667085] max-w-xl">
                Vaccinated, health-checked companions rescued across Bangalore ready for loving families at negligible (₹0) adoption cost.
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => onNavigateToLogin && onNavigateToLogin()}
              className="px-5 py-3 rounded-2xl bg-[#EFF3F7] hover:bg-[#D8FAF3] text-[#10192D] font-extrabold text-xs transition-colors flex items-center gap-2 self-start md:self-auto group"
            >
              <span>Browse Full Adoption Portal</span>
              <ArrowRight className="w-4 h-4 text-[#07865F] group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </RevealSection>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPets.map((animal) => {
              const id = animal.id || animal.listingId;
              const photo = (Array.isArray(animal.imageUrls) && animal.imageUrls[0]) || animal.photoUrl || '';
              const isLiked = Boolean(likedIds[id]);
              return (
                <StaggerItem key={id}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                    className="bg-[#FAFAF8] rounded-3xl border border-[#E5E9EC] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#07865F]/40 transition-all flex flex-col justify-between group h-full"
                  >
                    <div>
                      <div className="relative h-52 bg-[#EFF3F7] overflow-hidden">
                        {photo ? (
                          <img
                            src={photo}
                            alt={animal.animalName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🐾</div>
                        )}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[#10192D] text-[10px] font-extrabold shadow-xs">
                            {animal.animalCategory}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#07865F] text-white text-[10px] font-bold shadow-xs">
                            {animal.ageGroup}
                          </span>
                        </div>

                        {/* Interactive Favorite Heart Button */}
                        <motion.button
                          whileTap={{ scale: 0.78 }}
                          animate={isLiked ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                          transition={{ duration: 0.25 }}
                          type="button"
                          onClick={(e) => toggleFavorite(id, e)}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm hover:bg-white"
                          aria-label="Favorite pet"
                        >
                          <Heart className={`w-4 h-4 transition-colors ${isLiked ? 'text-red-500 fill-red-500' : 'text-[#667085]'}`} />
                        </motion.button>

                        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-[#10192D]/80 backdrop-blur text-[#CFF7E8] text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> {animal.vaccinationStatus || 'Vet Checked'}
                        </span>
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xl font-black font-heading text-[#10192D]">
                            {animal.animalName}
                          </h3>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#D8FAF3] text-[#006B63] text-[10px] font-extrabold">
                            <Tag className="w-3 h-3" /> Free / Negligible
                          </span>
                        </div>

                        <p className="text-xs text-[#667085] flex items-center gap-1.5 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-[#07865F] shrink-0" />
                          <span className="truncate">{animal.location}</span>
                        </p>

                        <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">
                          {animal.healthCondition || animal.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 grid grid-cols-2 gap-2.5">
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => setSelectedPet(animal)}
                        className="py-2.5 px-3 rounded-xl bg-white hover:bg-[#EFF3F7] text-[#10192D] border border-[#E5E9EC] font-bold text-xs transition-colors"
                      >
                        View Details
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => setSelectedPet(animal)}
                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Adopt</span>
                      </motion.button>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 6. PROMINENT EMERGENCY RESCUE CTA SECTION */}
      <section className="py-16 bg-[#FAFAF8]">
        <div className="container mx-auto px-4 lg:px-8">
          <RevealSection>
            <div className="rounded-[2rem] bg-gradient-to-br from-[#10192D] via-[#006B63] to-[#07865F] text-white p-8 sm:p-12 lg:p-14 shadow-2xl relative overflow-hidden">
              <div className="animate-orb-slow absolute -top-24 -right-24 w-80 h-80 bg-[#CFF7E8]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#CFF7E8] text-xs font-extrabold uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5" /> Rapid Response Active Now
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black font-heading leading-tight">
                    Spotted an Injured or Trapped Animal?
                  </h2>
                  <p className="text-sm sm:text-base text-[#D8FAF3]/90 max-w-2xl leading-relaxed">
                    Do not wait. Submit an instant GPS emergency report with a photograph — nearby verified rescuers and 24×7 veterinary trauma teams are alerted immediately.
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-3">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={onOpenReportModal}
                    className="w-full py-4 px-6 rounded-2xl bg-white hover:bg-[#CFF7E8] text-[#10192D] font-black text-sm shadow-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <span>Report Injured Animal Now</span>
                  </motion.button>
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    href="tel:1962"
                    className="w-full py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4 text-[#CFF7E8]" />
                    <span>24×7 Animal Helpline: 1962</span>
                  </motion.a>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 7. FOOTER & CONTACT */}
      <div id="contact">
        <Footer onOpenReportModal={onOpenReportModal} onNavigate={scrollToSection} onNavigateToLogin={onNavigateToLogin} />
      </div>

      {/* Animal Details / Adoption Modal */}
      <AnimalDetailsModal
        animal={selectedPet}
        isOpen={Boolean(selectedPet)}
        onClose={() => setSelectedPet(null)}
      />
    </div>
  );
}
