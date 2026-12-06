import React from 'react';
import { BookOpen, Leaf, ShieldAlert, Heart, Sun, AlertTriangle, CheckCircle2, Award } from 'lucide-react';

export default function EducationalHub({ onOpenReportModal }) {
  const topics = [
    {
      title: "Urban Street Animal Ecology & Coexistence",
      category: "EVS Core Topic 1",
      icon: "🐕",
      content: "Stray dogs and cats are an integral part of urban ecosystems in South Asia. Community feeding, vaccination (ARV - Anti-Rabies Vaccination), and CNVR (Catch-Neuter-Vaccinate-Release) reduce aggression and stabilize urban street populations humanely.",
      keyTakeaways: [
        "Feed community animals at designated fixed times to prevent pack territoriality.",
        "Rabies eradication requires 70%+ herd immunity vaccination in urban sectors.",
        "Cruelty against street animals is punishable under Section 11 of the PCA Act 1960."
      ]
    },
    {
      title: "Synthetic Manja String Hazards on Avian Wildlife",
      category: "EVS Core Topic 2",
      icon: "🦅",
      content: "Glass-coated and nylon kite strings (Chinese Manja) cut through feathers, muscle, and bone of urban raptors like Black Kites, Pigeons, and Owls. Non-biodegradable strings remain suspended on trees for years.",
      keyTakeaways: [
        "Support the total ban on non-biodegradable synthetic and glass-coated Manja.",
        "Never pull an entangled bird forcefully—carefully cut the string around branches.",
        "Keep rescued birds warm in a dark, ventilated cardboard box until avian rescuers arrive."
      ]
    },
    {
      title: "Single-Use Plastic Ingestion in Urban Cattle",
      category: "EVS Core Topic 3",
      icon: "🐄",
      content: "Abandoned street cattle consume plastic bags containing food scraps from unmanaged open garbage bins. Accumulation of non-digestible plastic leads to severe rumen impaction, bloat, and slow death.",
      keyTakeaways: [
        "Segregate wet organic waste from dry plastic waste at household source.",
        "Never throw food scraps wrapped inside tied plastic bags into public dumpsters.",
        "Report stray cattle with severe abdominal swelling to local Gau Seva trusts."
      ]
    },
    {
      title: "Urban Heat Island Effect & Dehydration Emergencies",
      category: "EVS Core Topic 4",
      icon: "☀️",
      content: "Concrete infrastructure elevates urban temperatures by 3-5°C above surrounding rural areas. Stray animals and migratory birds suffer fatal heatstroke and acute kidney failure due to lack of clean drinking water.",
      keyTakeaways: [
        "Place earthen water bowls (clay pots) outside homes, shops, and parks daily.",
        "Clean water bowls regularly to prevent mosquito breeding (Dengue/Malaria mitigation).",
        "If an animal collapses from heat, move to shade and sprinkle room-temperature water on paws."
      ]
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 md:p-10 shadow-xl border border-emerald-700/50">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-200 text-xs font-bold border border-emerald-600/50">
            <Leaf className="w-3.5 h-3.5 text-emerald-300" />
            <span>Environmental Studies (EVS) College Project</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold font-heading text-white">
            Urban Biodiversity & Animal Welfare Knowledge Hub
          </h2>

          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Understanding the ecological impact of urban hazards, animal welfare laws, and citizen first-aid protocols. Designed to promote sustainable urban ecosystems and community participation.
          </p>
        </div>
      </div>

      {/* Topics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {topics.map((item, idx) => (
          <div key={idx} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                {item.category}
              </span>
              <span className="text-2xl">{item.icon}</span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 font-heading">
              {item.title}
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              {item.content}
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Key Ecological Takeaways:
              </p>
              <ul className="space-y-1.5 text-slate-700 text-[11px]">
                {item.keyTakeaways.map((point, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Emergency First-Aid Callout Box */}
      <div className="bg-gradient-to-r from-red-900 to-amber-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-red-700/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <h3 className="text-xl font-bold font-heading text-white">Found an Injured Street Animal Right Now?</h3>
          </div>
          <p className="text-xs text-red-100 leading-relaxed">
            Do not touch bleeding wounds without gloves. Capture a quick photo, auto-detect GPS coordinates, and submit an emergency report on AniCare immediately.
          </p>
        </div>

        <button
          onClick={onOpenReportModal}
          className="px-6 py-3 bg-white text-red-900 hover:bg-slate-100 font-extrabold text-xs rounded-2xl shadow-lg transition-transform active:scale-95 shrink-0"
        >
          Report Injured Animal Now
        </button>
      </div>
    </div>
  );
}
