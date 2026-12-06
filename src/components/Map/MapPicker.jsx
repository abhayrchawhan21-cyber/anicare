import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Compass, AlertTriangle, Loader2 } from 'lucide-react';
import { reverseGeocode } from '../../services/dbService';

// Fix Leaflet default icon path bug in React bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Red Pin for Selected Incident Location
const customPinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom || 16, { animate: true, duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
}

function LocationMarkerEvents({ position, onPositionChange }) {
  useMapEvents({
    click(e) {
      onPositionChange([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? (
    <Marker
      position={position}
      draggable={true}
      icon={customPinIcon}
      eventHandlers={{
        dragend(e) {
          const marker = e.target;
          const pos = marker.getLatLng();
          onPositionChange([pos.lat, pos.lng]);
        },
      }}
    >
      <Popup>
        <div className="text-center p-1 font-sans">
          <p className="font-bold text-emerald-800 text-sm">📍 Real-time Rescue Spot</p>
          <p className="text-xs text-slate-500 mt-1">
            Lat: {position[0].toFixed(5)}, Lng: {position[1].toFixed(5)}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            Drag marker or click map to adjust exact spot
          </p>
        </div>
      </Popup>
    </Marker>
  ) : null;
}

export default function MapPicker({ location, onLocationChange, gpsStatus }) {
  const defaultCenter = [28.6139, 77.2090];
  const currentPos = (location && location.lat && location.lng) 
    ? [location.lat, location.lng] 
    : defaultCenter;

  const [isGeocoding, setIsGeocoding] = useState(false);
  const [resolvedAddress, setResolvedAddress] = useState('');

  const handlePositionChange = async (newPos) => {
    setIsGeocoding(true);
    const lat = newPos[0];
    const lng = newPos[1];
    
    onLocationChange({
      lat,
      lng,
      isManual: true,
      address: `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`
    });

    const realAddr = await reverseGeocode(lat, lng);
    if (realAddr) {
      setResolvedAddress(realAddr);
      onLocationChange({
        lat,
        lng,
        isManual: true,
        address: realAddr
      });
    }
    setIsGeocoding(false);
  };

  return (
    <div className="relative w-full h-[320px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
      <MapContainer
        center={currentPos}
        zoom={15}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={currentPos} zoom={16} />
        <LocationMarkerEvents position={currentPos} onPositionChange={handlePositionChange} />
      </MapContainer>

      {/* Floating map status bar */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex items-center justify-between bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-md border border-slate-200 text-xs">
        <div className="flex items-center gap-2 text-slate-700 min-w-0">
          <Compass className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="truncate font-medium">
            {isGeocoding ? 'Fetching real-time street address...' : resolvedAddress || 'Click on map or drag marker to set rescue spot.'}
          </span>
        </div>
        <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold shrink-0 ml-2">
          {currentPos[0].toFixed(4)}, {currentPos[1].toFixed(4)}
        </span>
      </div>

      {/* Geocoding indicator */}
      {isGeocoding && (
        <div className="absolute bottom-3 right-3 z-[400] bg-emerald-900 text-white text-[11px] px-3 py-1 rounded-full shadow flex items-center gap-1.5 font-medium">
          <Loader2 className="w-3 h-3 animate-spin text-emerald-300" />
          <span>Locating Address...</span>
        </div>
      )}

      {/* Permission warning if GPS denied */}
      {gpsStatus === 'denied' && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] bg-amber-50 border border-amber-200 text-amber-900 text-xs p-2 rounded-xl flex items-center gap-2 shadow font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>GPS permission denied. Click anywhere on the map to manually set the incident location.</span>
        </div>
      )}
    </div>
  );
}
