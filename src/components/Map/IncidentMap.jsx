import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { isCaseCompleted, normalizeCaseStatus } from '../../services/dbService';
import { AlertCircle, Clock, MapPin, CheckCircle, Navigation, ShieldCheck } from 'lucide-react';

const PIN_STYLES = {
  High: { dot: '#dc2626', ring: 'rgba(220, 38, 38, 0.45)', pulse: true },
  Medium: { dot: '#f59e0b', ring: 'rgba(245, 158, 11, 0.42)', pulse: true },
  Low: { dot: '#07865F', ring: 'rgba(7, 134, 95, 0.42)', pulse: true },
  Resolved: { dot: '#3b82f6', ring: 'rgba(59, 130, 246, 0.25)', pulse: false },
  Rescuer: { dot: '#10192D', ring: 'rgba(7, 134, 95, 0.5)', pulse: true }
};

function createPulsingDivIcon(styleKey, isSelected = false) {
  const cfg = PIN_STYLES[styleKey] || PIN_STYLES.Medium;
  const ringHtml = cfg.pulse
    ? `<span class="anicare-pin-ring" style="background:${cfg.ring};"></span>`
    : '';
  const size = isSelected ? 18 : 14;
  const selectedRing = isSelected ? 'box-shadow: 0 0 0 4px rgba(7, 134, 95, 0.35), 0 4px 12px rgba(16, 25, 45, 0.4);' : '';

  return L.divIcon({
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
    html: `<div class="anicare-pin-wrapper">${ringHtml}<span class="anicare-pin-dot" style="background:${cfg.dot};width:${size}px;height:${size}px;${selectedRing}"></span></div>`
  });
}

function AutoFitBounds({ cases }) {
  const map = useMap();
  useEffect(() => {
    if (cases && cases.length > 0) {
      const bounds = L.latLngBounds(cases.map(c => [c.latitude, c.longitude]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [cases, map]);
  return null;
}

export default function IncidentMap({
  cases = [],
  selectedCaseId,
  onSelectCase,
  onAcceptCase,
  userRole = 'rescuer',
  rescuerPos = null
}) {
  const defaultCenter = [12.9716, 77.5946]; // Bangalore center
  const rescuerIcon = useMemo(() => createPulsingDivIcon('Rescuer', false), []);

  // Active rescue route lines from rescuer vehicle to selected or active assigned cases
  const activeRouteLines = useMemo(() => {
    if (!rescuerPos || !rescuerPos.lat || !rescuerPos.lng) return [];
    const targets = cases.filter((c) => {
      if (isCaseCompleted(c.status)) return false;
      if (selectedCaseId && c.id === selectedCaseId) return true;
      return Boolean(c.assignedRescuerId);
    });
    return targets.map((target) => ({
      id: target.id,
      isSelected: target.id === selectedCaseId,
      positions: [
        [rescuerPos.lat, rescuerPos.lng],
        [target.latitude, target.longitude]
      ]
    }));
  }, [cases, rescuerPos, selectedCaseId]);

  return (
    <div className="relative w-full h-[450px] md:h-[520px] rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-100">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {cases.length > 0 && <AutoFitBounds cases={cases} />}

        {/* Animated dashed rescue dispatch routes */}
        {activeRouteLines.map((route) => (
          <Polyline
            key={`route-${route.id}`}
            positions={route.positions}
            pathOptions={{
              color: route.isSelected ? '#07865F' : '#006B63',
              weight: route.isSelected ? 4 : 2.5,
              opacity: route.isSelected ? 0.9 : 0.55,
              dashArray: '8 8'
            }}
          />
        ))}

        {/* Live Rescuer Vehicle Marker */}
        {rescuerPos && rescuerPos.lat && rescuerPos.lng && (
          <Marker position={[rescuerPos.lat, rescuerPos.lng]} icon={rescuerIcon}>
            <Popup>
              <div className="text-xs font-bold text-[#10192D] p-1">
                🚑 Your Live Rescue Unit Location
              </div>
            </Popup>
          </Marker>
        )}

        {cases.map((incident) => {
          const styleKey = isCaseCompleted(incident.status)
            ? 'Resolved'
            : (incident.urgency || 'Medium');
          const iconType = createPulsingDivIcon(styleKey, incident.id === selectedCaseId);

          return (
            <Marker
              key={incident.id}
              position={[incident.latitude, incident.longitude]}
              icon={iconType}
              eventHandlers={{
                click: () => onSelectCase && onSelectCase(incident)
              }}
            >
              <Popup className="incident-popup">
                <div className="p-1 max-w-[240px]">
                  <div className="relative h-28 w-full rounded-lg overflow-hidden mb-2 bg-slate-100">
                    <img
                      src={incident.photoUrl}
                      alt={incident.animalType}
                      className="w-full h-full object-cover"
                    />
                    <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white shadow ${incident.urgency === 'High' ? 'bg-red-600' : incident.urgency === 'Medium' ? 'bg-amber-600' : 'bg-emerald-600'
                      }`}>
                      {incident.urgency} Urgency
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-800 text-sm flex items-center justify-between">
                    <span>{incident.animalType} ({incident.animalSubcategory || 'Stray'})</span>
                    <span className="font-mono text-[10px] text-slate-400">#{incident.trackingCode}</span>
                  </h4>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {incident.injuryDescription}
                  </p>

                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      <Clock className="w-3 h-3" /> {incident.status}
                    </span>
                  </div>

                  {onSelectCase && (
                    <button
                      onClick={() => onSelectCase(incident)}
                      className="mt-3 w-full py-1.5 px-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold shadow transition-colors flex items-center justify-center gap-1"
                    >
                      <MapPin className="w-3.5 h-3.5" /> View Full Case
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map legend overlay */}
      <div className="absolute bottom-3 right-3 z-[400] bg-white/95 backdrop-blur-md p-2.5 rounded-xl shadow-lg border border-slate-200 text-xs flex flex-col gap-1.5">
        <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wider mb-0.5">Urgency Legend</span>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-red-500 shadow-sm border border-white"></span>
          <span>High Urgency</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm border border-white"></span>
          <span>Medium Urgency</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm border border-white"></span>
          <span>Low Urgency</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-blue-500 shadow-sm border border-white"></span>
          <span>Resolved Case</span>
        </div>
      </div>
    </div>
  );
}
