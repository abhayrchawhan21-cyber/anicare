import React from 'react';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  HeartHandshake,
  Search,
  ShieldCheck,
  KeyRound,
  Home,
  Building2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function BottomNavbar({
  activeTab,
  setActiveTab,
  onOpenReportModal,
  onOpenAuthModal
}) {
  const { user } = useAuth();
  const userRole = user?.role || 'citizen';

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-surface border-t border-[#E5E9EC] shadow-[0_-4px_20px_rgba(16,25,45,0.06)] px-2 py-1.5 safe-bottom"
    >
      {/* CITIZEN MOBILE BOTTOM NAV */}
      {userRole === 'citizen' && (
        <div className="grid grid-cols-5 items-center justify-items-center max-w-md mx-auto">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('home')}
            className={`relative flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'home' ? 'text-[#07865F] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeTab === 'home' ? 'bg-[#CFF7E8]' : ''}`}>
              <Home className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">Home</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('adopt')}
            className={`relative flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'adopt' ? 'text-[#07865F] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeTab === 'adopt' ? 'bg-[#CFF7E8]' : ''}`}>
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">Adopt</span>
          </motion.button>

          {/* REPORT - PROMINENT ACTION BUTTON */}
          <div className="flex flex-col items-center -mt-6">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={onOpenReportModal}
              className="w-13 h-13 rounded-full bg-gradient-to-tr from-[#07865F] to-[#006B63] text-white flex items-center justify-center shadow-xl shadow-[#07865F]/30 border-4 border-white group"
              aria-label="Report Injured Animal"
            >
              <PlusCircle className="w-7 h-7 group-hover:rotate-90 transition-transform duration-300" />
            </motion.button>
            <span className="text-[10px] font-extrabold text-[#07865F] tracking-tight mt-0.5">
              Report
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('directory')}
            className={`relative flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'directory' ? 'text-[#07865F] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeTab === 'directory' ? 'bg-[#CFF7E8]' : ''}`}>
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">Hospitals</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('tracker')}
            className={`relative flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'tracker' ? 'text-[#07865F] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeTab === 'tracker' ? 'bg-[#CFF7E8]' : ''}`}>
              <Search className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">Track</span>
          </motion.button>
        </div>
      )}

      {/* RESCUER MOBILE BOTTOM NAV */}
      {userRole === 'rescuer' && (
        <div className="grid grid-cols-3 items-center justify-items-center max-w-md mx-auto">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('rescuer')}
            className={`flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'rescuer' ? 'text-[#006B63] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl ${activeTab === 'rescuer' ? 'bg-[#D8FAF3]' : ''}`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Dashboard</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('tracker')}
            className={`flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'tracker' ? 'text-[#006B63] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl ${activeTab === 'tracker' ? 'bg-[#D8FAF3]' : ''}`}>
              <Search className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Track</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center gap-0.5 w-full py-1 ${
              activeTab === 'profile' ? 'text-[#006B63] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`w-5 h-5 rounded-full ${activeTab === 'profile' ? 'bg-[#07865F] ring-2 ring-[#CFF7E8]' : 'bg-[#006B63]'} text-white text-[9px] font-black flex items-center justify-center`}>
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'R'}
            </div>
            <span className="text-[10px]">Profile</span>
          </motion.button>
        </div>
      )}

      {/* ADMIN MOBILE BOTTOM NAV */}
      {userRole === 'admin' && (
        <div className="grid grid-cols-2 items-center justify-items-center max-w-xs mx-auto">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center justify-center gap-0.5 w-full py-1 rounded-2xl transition-colors ${
              activeTab === 'admin' ? 'text-[#10192D] font-bold' : 'text-[#667085]'
            }`}
          >
            <div className={`p-1 rounded-xl ${activeTab === 'admin' ? 'bg-[#EFF3F7]' : ''}`}>
              <KeyRound className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Admin Portal</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onOpenAuthModal && onOpenAuthModal('profile')}
            className="flex flex-col items-center justify-center gap-0.5 w-full py-1 text-[#667085]"
          >
            <div className="w-5 h-5 rounded-full bg-[#10192D] text-white text-[9px] font-black flex items-center justify-center">
              A
            </div>
            <span className="text-[10px]">Account</span>
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}
