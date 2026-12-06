import React from 'react';
import { HeartHandshake, ShieldAlert, Phone, Mail, Leaf, Globe, Share2, MessageCircle } from 'lucide-react';

export default function Footer({ onOpenReportModal, onNavigate, onNavigateToLogin }) {
  return (
    <footer className="bg-[#10192D] text-slate-300 pt-14 pb-8 border-t border-slate-800 mt-auto">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand & Purpose */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#07865F] to-[#006B63] flex items-center justify-center text-white shadow-md">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-white tracking-tight font-heading block">
                  AniCare
                </span>
                <span className="text-[11px] text-[#CFF7E8] font-semibold">
                  Locate • Report • Rescue
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Modern emergency rescue dispatch and adoption network connecting citizens, certified rescuers, and veterinary hospitals to protect urban street animals.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#006B63]/40 border border-[#07865F]/40 text-[#CFF7E8] text-[11px] font-semibold">
              <Leaf className="w-3.5 h-3.5 text-[#CFF7E8]" />
              <span>Urban Animal Welfare Grid</span>
            </div>
          </div>

          {/* Col 2: Quick Navigation */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#CFF7E8]">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {[
                { label: 'Home', id: 'home' },
                { label: 'About & Impact', id: 'about' },
                { label: 'How It Works', id: 'how-it-works' },
                { label: 'Featured Adoptions', id: 'adoption' }
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate(link.id)}
                    className="hover:text-white transition-colors"
                  >
                    • {link.label}
                  </button>
                </li>
              ))}
              {onNavigateToLogin && (
                <li>
                  <button
                    type="button"
                    onClick={onNavigateToLogin}
                    className="text-[#CFF7E8] hover:underline font-bold"
                  >
                    • Citizen / Rescuer / Admin Login
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Contact Information */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#CFF7E8]">
              Contact & Hotlines
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#07865F] shrink-0" />
                <span>Helpline: <strong className="text-white">1962 / 1800-11-2244</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Dispatch Control: <strong className="text-white">+91 98111 22334</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#07865F] shrink-0" />
                <span>Email: <span className="text-slate-200">dispatch@anicare.org</span></span>
              </li>
            </ul>
            {/* Social Links */}
            <div className="flex items-center gap-2 pt-1">
              {[
                { label: 'Website', icon: Globe },
                { label: 'Community', icon: MessageCircle },
                { label: 'Share', icon: Share2 }
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href="#contact"
                    aria-label={social.label}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-[#07865F] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Col 4: Quick Emergency Action */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#CFF7E8]">
              Spotted an Injured Animal?
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every second counts. Report GPS coordinates and upload a photo for instant rescuer dispatch.
            </p>
            <button
              type="button"
              onClick={onOpenReportModal}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Report Injured Animal Now</span>
            </button>
          </div>
        </div>

        {/* Bottom copyright & disclaimer */}
        <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500 space-y-2">
          <p>© 2026 AniCare — Locate. Report. Rescue. All rights reserved.</p>
          <p className="text-[11px] text-slate-600">
            AI vision triaging provides preliminary assistance and does not replace certified veterinary diagnosis.
          </p>
        </div>
      </div>
    </footer>
  );
}
