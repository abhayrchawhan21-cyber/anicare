import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { EASE_SMOOTH } from '../Motion/MotionPrimitives';
import {
  HeartHandshake,
  LogOut,
  Menu,
  X,
  PlusCircle,
  Coins,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

export default function DashboardShell({
  navItems = [],
  activeTab,
  onSelectTab,
  onOpenReportModal,
  roleLabel = 'Citizen Portal',
  roleBadgeColor = 'bg-[#CFF7E8] text-[#006B63]',
  headerExtra = null,
  showXpBadge = false,
  userXP = 120,
  children
}) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  const handleNavClick = (id) => {
    onSelectTab && onSelectTab(id);
    setSidebarOpen(false);
  };

  const role = user?.role || 'citizen';

  return (
    <div className="min-h-screen flex bg-[#FAFAF8] text-[#10192D]">
      {/* Mobile Animated Sidebar Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-[#10192D]/50 backdrop-blur-xs lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR NAVIGATION (Responsive + Smooth Desktop Collapse/Expand) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-[#E5E9EC] flex flex-col justify-between transition-all duration-300 ease-out ${
          desktopCollapsed ? 'lg:w-20' : 'lg:w-68'
        } w-68 ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className="px-4 py-4 border-b border-[#E5E9EC] flex items-center justify-between gap-2">
            <div
              onClick={() => handleNavClick(navItems[0]?.id || 'home')}
              className="flex items-center gap-3 cursor-pointer group min-w-0"
            >
              <motion.div
                whileHover={{ rotate: [0, -6, 6, 0], scale: 1.05 }}
                transition={{ duration: 0.35 }}
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#07865F] to-[#006B63] flex items-center justify-center text-white shadow-md shadow-[#07865F]/20 shrink-0"
              >
                <HeartHandshake className="w-5 h-5" />
              </motion.div>
              {!desktopCollapsed && (
                <div className="min-w-0">
                  <span className="font-extrabold text-lg tracking-tight text-[#10192D] font-heading block leading-none">
                    AniCare
                  </span>
                  <span className="text-[10px] font-semibold text-[#667085] mt-1 block truncate">
                    Locate • Report • Rescue
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDesktopCollapsed(!desktopCollapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-[#667085] hover:text-[#10192D] hover:bg-[#EFF3F7] transition-colors shrink-0"
              title={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {desktopCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#667085] hover:bg-[#EFF3F7]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Role Indicator Pill */}
          {!desktopCollapsed && (
            <div className="px-5 pt-4 pb-2">
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${roleBadgeColor}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {roleLabel}
              </span>
            </div>
          )}

          {/* Nav Links with Sliding Active Pill */}
          <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ x: desktopCollapsed ? 0 : 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleNavClick(item.id)}
                  title={desktopCollapsed ? item.label : undefined}
                  className={`relative w-full flex items-center ${desktopCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'} gap-2.5 py-2.5 rounded-2xl text-xs font-bold transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#667085] hover:text-[#10192D] hover:bg-[#EFF3F7]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`sidebar-active-pill-${role}`}
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#07865F] to-[#006B63] shadow-md shadow-[#07865F]/20"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5 truncate">
                    {Icon && <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#CFF7E8]' : 'text-[#07865F]'}`} />}
                    {!desktopCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!desktopCollapsed && item.badge !== undefined && item.badge !== null && item.badge > 0 && (
                    <motion.span
                      key={item.badge}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className={`relative z-10 text-[10px] font-black px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#D8FAF3] text-[#006B63]'
                      }`}
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* User Footer Card + Logout */}
        <div className="p-3.5 border-t border-[#E5E9EC] bg-[#FAFAF8] space-y-3">
          {user && (
            <div className={`flex items-center ${desktopCollapsed ? 'justify-center' : 'gap-3'}`}>
              <div className={`w-9 h-9 rounded-xl text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs ${
                role === 'admin' ? 'bg-[#10192D]' : role === 'rescuer' ? 'bg-[#006B63]' : 'bg-[#07865F]'
              }`}>
                {user.avatarEmoji || (user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U')}
              </div>
              {!desktopCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#10192D] truncate">{user.displayName}</p>
                  <p className="text-[10px] font-medium text-[#667085] truncate">{user.email}</p>
                </div>
              )}
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={logout}
            title={desktopCollapsed ? 'Sign Out' : undefined}
            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-[#E5E9EC] hover:border-red-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!desktopCollapsed && <span>Sign Out</span>}
          </motion.button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 glass-surface border-b border-[#E5E9EC] px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#EFF3F7] text-[#10192D]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={activeTab}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_SMOOTH }}
                  className="text-sm sm:text-base font-extrabold text-[#10192D] font-heading truncate"
                >
                  {navItems.find((n) => n.id === activeTab)?.label || 'Dashboard'}
                </motion.h1>
              </AnimatePresence>
              <p className="text-[11px] text-[#667085] hidden sm:block truncate">
                AniCare Emergency Animal Rescue & Welfare Network
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerExtra}

            {showXpBadge && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => handleNavClick('profile')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D8FAF3]/80 hover:bg-[#CFF7E8] border border-[#07865F]/20 text-xs font-extrabold text-[#006B63] transition-colors"
                title="Open Profile & XP Rewards Store"
              >
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-mono">{userXP} XP</span>
              </motion.button>
            )}

            {role === 'citizen' && onOpenReportModal && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={onOpenReportModal}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white font-bold text-xs shadow-md shadow-[#07865F]/20 transition-all flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4 text-[#CFF7E8]" />
                <span className="hidden sm:inline">Report Injured Animal</span>
                <span className="sm:hidden">Report</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Smooth Page/Tab Body Transition */}
        <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
