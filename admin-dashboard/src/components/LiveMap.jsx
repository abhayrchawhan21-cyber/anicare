import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';

// Fix default Leaflet icon paths in React bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Red Icon for High Urgency, Emerald for Normal
const highUrgencyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const defaultGreenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function LiveMap({ cases, onSelectCase }) {
  // Filter for real reports with valid numeric GPS coordinates only (NO fake markers)
  const validMapCases = cases.filter(c => 
    typeof c.latitude === 'number' && !isNaN(c.latitude) &&
    typeof c.longitude === 'number' && !isNaN(c.longitude)
  );

  // Default center (Delhi NCR Grid or first real case coordinate)
  const defaultCenter = validMapCases.length > 0 
    ? [validMapCases[0].latitude, validMapCases[0].longitude] 
    : [28.6139, 77.2090];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold font-heading text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-600" />
            <span>Live Firestore Spatial Incident Map</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Displaying {validMapCases.length} real report location pin(s) directly from Firestore. Strictly zero sample/fake markers.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 border border-red-200">
            🔴 High Urgency Pin
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
            🟢 Medium / Low Pin
          </span>
        </div>
      </div>

      {/* Leaflet Map Canvas Container */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm space-y-3">
        {validMapCases.length === 0 ? (
          <div className="h-[550px] w-full bg-slate-900 rounded-2xl flex flex-col items-center justify-center text-white space-y-3 p-6 text-center">
            <MapPin className="w-12 h-12 text-emerald-400 animate-bounce" />
            <h3 className="font-extrabold text-base">No emergency report coordinates in database yet.</h3>
            <p className="text-xs text-slate-400 max-w-md">
              Submit a real emergency report with device GPS enabled on http://localhost:5173 to render live incident markers on this map.
            </p>
          </div>
        ) : (
          <div className="h-[550px] w-full rounded-2xl overflow-hidden border border-slate-200 relative">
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

              {validMapCases.map((incident) => {
                const isHighUrgent = incident.urgency === 'High';
                const position = [incident.latitude, incident.longitude];

                return (
                  <Marker
                    key={incident.id}
                    position={position}
                    icon={isHighUrgent ? highUrgencyIcon : defaultGreenIcon}
                  >
                    <Popup>
                      <div className="p-1 max-w-xs space-y-2 font-sans">
                        {incident.photoUrl && (
                          <img
                            src={incident.photoUrl}
                            alt={incident.animalType}
                            className="w-full h-24 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-sm">{incident.animalType}</span>
                          <span className="font-mono text-[10px] text-emerald-800 font-bold">#{incident.trackingCode}</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">{incident.address}</p>
                        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                          <span className="font-semibold text-slate-700">{incident.status}</span>
                          <span className={`font-bold ${isHighUrgent ? 'text-red-600' : 'text-emerald-700'}`}>
                            {incident.urgency}
                          </span>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        )}
      </div>
    </div>
  );
}
