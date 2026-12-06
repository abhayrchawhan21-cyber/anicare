import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  BarChart3, 
  FileText, 
  MapPin, 
  UserCheck, 
  FolderKanban, 
  LogOut, 
  Database,
  Menu,
  X,
  User,
  HeartHandshake
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, logout, isFirebaseConfigured } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'adoptions', label: 'Adoptions', icon: HeartHandshake },
    { id: 'reports', label: 'Emergency Reports', icon: FileText },
    { id: 'map', label: 'Live Map', icon: MapPin },
    { id: 'rescuers', label: 'Rescuers & NGOs', icon: UserCheck },
    { id: 'cases', label: 'Case Management', icon: FolderKanban },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800 shadow-lg">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        
        {/* Brand Header */}
        <div className="flex items-center gap-3 select-none cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-900/40">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight font-heading text-white">AniCare</span>
              <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Admin Center
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              Real-Time Emergency Control & Rescuer Grid
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  isActive 
                    ? 'bg-emerald-800 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 text-emerald-400" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Info & Logout Button */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <User className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-slate-200">{user?.displayName || user?.email || 'Admin'}</span>
          </div>

          <button
            onClick={logout}
            className="px-3.5 py-2 bg-red-950/80 hover:bg-red-900 text-red-200 hover:text-white text-xs font-bold rounded-xl border border-red-800 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-slate-300 hover:text-white rounded-xl"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-3">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileOpen(false); }}
                  className={`text-left px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 ${
                    activeTab === item.id ? 'bg-emerald-800 text-white' : 'text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 text-emerald-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 truncate max-w-[200px]">{user?.email}</span>
            <button
              onClick={logout}
              className="px-3 py-1.5 bg-red-900 text-white text-xs font-bold rounded-xl flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
