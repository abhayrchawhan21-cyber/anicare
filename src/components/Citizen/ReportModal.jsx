import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { analyzeAnimalImage } from '../../services/aiService';
import { addCaseReport, reverseGeocode } from '../../services/dbService';
import MapPicker from '../Map/MapPicker';
import CameraCaptureModal from './CameraCaptureModal';
import { EASE_SMOOTH, SuccessCheckmark } from '../Motion/MotionPrimitives';
import confetti from 'canvas-confetti';
import { 
  X, 
  Camera, 
  Upload, 
  Sparkles, 
  MapPin, 
  Navigation, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  Key,
  User,
  Phone,
  Lock,
  Loader2,
  RefreshCw,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';

export default function ReportModal({ isOpen, onClose, onSuccessReport }) {
  const { user } = useAuth();
  const [step, setStep] = useState(1); // 1: Photo & AI, 2: Details & Location, 3: Success

  // Form fields
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [animalType, setAnimalType] = useState('Dog');
  const [urgency, setUrgency] = useState('High');
  const [injuryDescription, setInjuryDescription] = useState('');
  const [emergencyNotes, setEmergencyNotes] = useState('');
  const [reporterName, setReporterName] = useState(user?.displayName || '');
  const [reporterPhone, setReporterPhone] = useState(user?.phone || '');
  const [privacyConsent, setPrivacyConsent] = useState(true);

  // Camera modal state
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);

  // Custom Gemini API Key input (if ML server or env key not present)
  const [customApiKey, setCustomApiKey] = useState('');

  // GPS & Location state (default Bangalore grid center if permission not granted yet)
  const [gpsLocation, setGpsLocation] = useState({ lat: 12.9716, lng: 77.5946 });
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [gpsTimestamp, setGpsTimestamp] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('pending'); // 'pending' | 'granted' | 'denied'
  const [addressText, setAddressText] = useState('');
  const [isLocatingAddress, setIsLocatingAddress] = useState(false);

  // AI Assessment State
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedCase, setSubmittedCase] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchDeviceGps();
    }
  }, [isOpen]);

  const fetchDeviceGps = () => {
    setGpsStatus('pending');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = position.coords.accuracy;
          setGpsLocation({ lat, lng });
          setGpsAccuracy(accuracy);
          setGpsTimestamp(new Date().toLocaleTimeString());
          setGpsStatus('granted');

          // Reverse geocode real street address
          setIsLocatingAddress(true);
          const realAddress = await reverseGeocode(lat, lng);
          if (realAddress) {
            setAddressText(realAddress);
          } else {
            setAddressText(`GPS Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
          }
          setIsLocatingAddress(false);
        },
        (error) => {
          console.warn("Geolocation permission denied or unavailable:", error.message);
          setGpsStatus('denied');
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    } else {
      setGpsStatus('denied');
    }
  };

  // Handle Photo Capture from Live Camera Modal
  const handleCapturedCameraPhoto = (dataUrl) => {
    setPhotoUrl(dataUrl);
    setErrorMessage('');
    runAiScan(dataUrl, injuryDescription);
  };

  // Handle Photo Upload from Gallery
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage("File size exceeds 8MB limit. Please upload a smaller image.");
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setPhotoUrl(dataUrl);
      setErrorMessage('');
      runAiScan(dataUrl, injuryDescription);
    };
    reader.readAsDataURL(file);
  };

  // Remove current photo
  const handleRemovePhoto = () => {
    setPhotoUrl('');
    setPhotoFile(null);
    setAiResult(null);
    setAiError('');
  };

  // Run AI Vision Analysis (FastAPI PyTorch ML Server / Gemini Vision)
  const runAiScan = async (imageInput, notes) => {
    setIsAiAnalyzing(true);
    setErrorMessage('');
    setAiError('');
    try {
      const result = await analyzeAnimalImage(imageInput || photoUrl, notes, customApiKey);
      setAiResult(result);
      if (result.probableCategory && result.probableCategory !== "Classification Unavailable") {
        const catLower = result.probableCategory.toLowerCase();
        if (catLower.includes('dog') || catLower.includes('canine')) setAnimalType('Dog');
        else if (catLower.includes('cat') || catLower.includes('feline')) setAnimalType('Cat');
        else if (catLower.includes('bird') || catLower.includes('avian') || catLower.includes('kite')) setAnimalType('Bird');
        else if (catLower.includes('cattle') || catLower.includes('cow') || catLower.includes('bull')) setAnimalType('Cattle');
        else if (catLower.includes('monkey') || catLower.includes('primate')) setAnimalType('Monkey');
        else setAnimalType('Wildlife');
      }
    } catch (err) {
      setAiError(err.message);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // Submit Emergency Report
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!photoUrl) {
      setErrorMessage("Please capture or upload a photo of the injured animal.");
      return;
    }

    if (!injuryDescription.trim()) {
      setErrorMessage("Please enter a brief description of visible injuries.");
      return;
    }

    setIsSubmitting(true);
    try {
      const newReport = await addCaseReport({
        animalType,
        urgency,
        injuryDescription,
        emergencyNotes,
        photoUrl,
        latitude: gpsLocation.lat,
        longitude: gpsLocation.lng,
        gpsAccuracy: gpsAccuracy || 10,
        address: addressText || `Lat: ${gpsLocation.lat.toFixed(5)}, Lng: ${gpsLocation.lng.toFixed(5)}`,
        reporterId: user?.uid || null,
        reporterName: reporterName || user?.displayName || "Anonymous Citizen",
        reporterPhone: reporterPhone || user?.phone || "",
        reporterEmail: user?.email || "",
        privacyConsent,
        aiAssessment: aiResult
      });

      setSubmittedCase(newReport);
      setStep(3); // Go to success step

      // Trigger Confetti celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      if (onSuccessReport) {
        onSuccessReport(newReport);
      }
    } catch (err) {
      setErrorMessage("Failed to submit report: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[1000] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.28, ease: EASE_SMOOTH }}
              className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 my-auto"
            >
          
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white shadow font-bold text-lg">
                🚨
              </div>
              <div>
                <h3 className="font-extrabold text-lg font-heading tracking-tight">Report An Injured Animal</h3>
                <p className="text-xs text-emerald-200">Real-time Emergency Dispatch Network</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <div className="p-6">
            {/* Error Banner */}
            <AnimatePresence>
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-4 bg-red-50 border border-red-200 text-red-800 text-xs p-3 rounded-xl flex items-center gap-2 font-medium"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="report-step-1"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                  className="space-y-6"
                >
                {/* 1. Photo Capture Options Section */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                    <span>1. Animal Photograph *</span>
                    <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" /> PyTorch ML Triaging
                    </span>
                  </label>

                  {photoUrl ? (
                    <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500 bg-slate-950 h-60 group">
                      <img
                        src={photoUrl}
                        alt="Captured animal"
                        className="w-full h-full object-cover"
                      />

                      {/* Photo Overlay Actions */}
                      <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setIsCameraModalOpen(true)}
                          className="px-3.5 py-2 bg-white text-slate-800 font-bold text-xs rounded-xl shadow hover:bg-slate-100 flex items-center gap-1.5"
                        >
                          <Camera className="w-4 h-4 text-emerald-600" /> Retake Camera
                        </button>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="px-3 py-2 bg-red-600 text-white font-bold text-xs rounded-xl shadow hover:bg-red-700 flex items-center gap-1.5"
                        >
                          <Trash2 className="w-4 h-4" /> Remove
                        </button>
                      </div>

                      {isAiAnalyzing && (
                        <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center text-white p-4">
                          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mb-2" />
                          <p className="text-sm font-bold">Evaluating with PyTorch ML Model...</p>
                          <p className="text-xs text-slate-300">FastAPI backend classification</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Option A: Open Camera */}
                      <button
                        type="button"
                        onClick={() => setIsCameraModalOpen(true)}
                        className="border-2 border-dashed border-emerald-400 hover:border-emerald-600 bg-emerald-50/60 hover:bg-emerald-50 rounded-2xl p-6 text-center transition-all group flex flex-col items-center justify-center space-y-2 shadow-sm"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                          <Camera className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm">Open Live Camera</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">Use device camera feed & snapshot</p>
                        </div>
                        <span className="px-3 py-1 bg-emerald-800 text-white text-[11px] font-bold rounded-lg">
                          📷 Take Photo Now
                        </span>
                      </button>

                      {/* Option B: Upload from Gallery */}
                      <label className="border-2 border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-2xl p-6 text-center transition-all cursor-pointer group flex flex-col items-center justify-center space-y-2 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm">Upload from Gallery</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">Select existing image file</p>
                        </div>
                        <span className="px-3 py-1 bg-slate-800 text-white text-[11px] font-bold rounded-lg">
                          🖼️ Browse File
                        </span>
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </label>
                    </div>
                  )}
                </div>

                {/* AI Assessment Output Card */}
                {aiResult && aiResult.is_valid === false ? (
                  <div className="bg-red-950/90 text-white rounded-2xl p-4 border border-red-700/80 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center gap-2 border-b border-red-800 pb-2">
                      <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                      <span className="font-extrabold text-xs font-heading tracking-wide uppercase text-red-200">
                        Image Validation Failed
                      </span>
                    </div>
                    <p className="text-sm font-bold text-red-100">
                      {aiResult.validation_message || aiResult.disclaimer || "No recognizable supported animal was detected in this photo."}
                    </p>
                    <p className="text-xs text-red-300">
                      AniCare requires a clear photo of a supported street animal (Dog, Cat, Bird, Cattle, Wildlife) before injury assessment or report submission.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCameraModalOpen(true)}
                        className="px-3.5 py-2 bg-white text-slate-900 font-bold text-xs rounded-xl shadow hover:bg-slate-100 flex items-center gap-1.5"
                      >
                        <Camera className="w-4 h-4 text-emerald-600" /> Retake Clear Photo
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3.5 py-2 bg-red-800 text-white font-bold text-xs rounded-xl hover:bg-red-700 flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" /> Select Different File
                      </button>
                    </div>
                  </div>
                ) : (
                  aiResult && (
                    <div className="bg-slate-900 text-white rounded-2xl p-4 border border-emerald-700/60 shadow-lg space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span className="font-extrabold text-xs font-heading tracking-wide">Model Assessment</span>
                          <span className="bg-emerald-900 text-emerald-200 text-[10px] px-2 py-0.5 rounded font-mono">
                            {aiResult.analysisMode}
                          </span>
                        </div>

                        {aiResult.urgencyLevel && (
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            aiResult.urgencyLevel === 'High' ? 'bg-red-600 text-white' : aiResult.urgencyLevel === 'Medium' ? 'bg-amber-600 text-white' : aiResult.urgencyLevel === 'Low' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                          }`}>
                            {aiResult.urgencyLevel}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <p className="text-slate-400 text-[11px]">Animal Category:</p>
                          <p className="font-bold text-emerald-200 text-sm">{aiResult.probableCategory}</p>
                        </div>

                        {aiResult.animalDetectionConfidence && (
                          <div>
                            <p className="text-slate-400 text-[11px]">Animal Detection Conf:</p>
                            <p className="font-mono font-bold text-emerald-400 text-sm">
                              {(aiResult.animalDetectionConfidence * 100).toFixed(0)}%
                            </p>
                          </div>
                        )}

                        {aiResult.confidenceScore ? (
                          <div>
                            <p className="text-slate-400 text-[11px]">Injury Model Conf:</p>
                            <p className="font-mono font-bold text-amber-300 text-sm">
                              {(aiResult.confidenceScore * 100).toFixed(0)}%
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-slate-400 text-[11px]">Injury Model Conf:</p>
                            <p className="text-slate-400 text-xs italic">N/A</p>
                          </div>
                        )}
                      </div>

                      {aiResult.visibleInjuries && (
                        <div>
                          <p className="text-slate-400 text-[11px] mb-1">Predicted Injury Classes:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {aiResult.visibleInjuries.map((inj, idx) => (
                              <span key={idx} className="bg-slate-800 text-slate-200 px-2.5 py-1 rounded-lg text-[11px] border border-slate-700">
                                • {inj}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-800">
                        {aiResult.disclaimer}
                      </p>
                    </div>
                  )
                )}



                {/* Next Step Button */}
                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={isAiAnalyzing || !photoUrl || (aiResult && aiResult.is_valid === false)}
                    onClick={() => {
                      if (!photoUrl) {
                        setErrorMessage("Please capture or upload a photo before proceeding.");
                        return;
                      }
                      if (aiResult && aiResult.is_valid === false) {
                        setErrorMessage(aiResult.validation_message || "Cannot proceed: No supported animal detected in the photo.");
                        return;
                      }
                      setStep(2);
                    }}
                    className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Continue to Location & Injury Details</span> →
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.form
                key="report-step-2"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {/* Animal Type & Emergency Priority Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      2. Animal Category *
                    </label>
                    <select
                      value={animalType}
                      onChange={(e) => setAnimalType(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-[#07865F] focus:outline-none"
                    >
                      <option value="Dog">🐕 Street Dog / Puppy</option>
                      <option value="Cat">🐈 Cat / Kitten</option>
                      <option value="Bird">🦅 Bird / Raptor / Kite</option>
                      <option value="Cattle">🐄 Cow / Calf / Cattle</option>
                      <option value="Wildlife">🐿️ Squirrel / Urban Wildlife</option>
                      <option value="Other">🐾 Other Animal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Emergency Priority *
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'Low', label: 'Low', activeClass: 'bg-[#07865F] text-white border-[#07865F]' },
                        { id: 'Medium', label: 'Medium', activeClass: 'bg-amber-500 text-white border-amber-500' },
                        { id: 'High', label: 'High', activeClass: 'bg-red-600 text-white border-red-600' }
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setUrgency(lvl.id)}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            urgency === lvl.id
                              ? `${lvl.activeClass} shadow-sm`
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Visible Injuries Description */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    3. Visible Injury Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={injuryDescription}
                    onChange={(e) => setInjuryDescription(e.target.value)}
                    placeholder="Describe visible injuries (e.g. bleeding leg trauma, glass kite string manja cut, unconsciousness, severe mange...)"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                  />
                </div>

                {/* Emergency Notes */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Emergency Notes / Landmark Hints
                  </label>
                  <input
                    type="text"
                    value={emergencyNotes}
                    onChange={(e) => setEmergencyNotes(e.target.value)}
                    placeholder="e.g. Next to Metro Gate 2 under neem tree, provided water"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                  />
                </div>

                {/* GPS Coordinates & Interactive Map */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                      4. Incident Real-Time GPS Location *
                    </label>
                    
                    <button
                      type="button"
                      onClick={fetchDeviceGps}
                      className="text-[11px] font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
                    >
                      <Navigation className="w-3 h-3 text-emerald-600" /> Locate Device GPS
                    </button>
                  </div>

                  {/* GPS Status Banner */}
                  <div className="bg-slate-100 p-3 rounded-xl text-xs mb-3 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${gpsStatus === 'granted' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                      <span className="font-semibold text-slate-800">
                        {gpsStatus === 'granted' ? 'Live GPS Lock Acquired' : 'Manual Map Location Selection'}
                      </span>
                    </div>

                    {gpsAccuracy && (
                      <span className="text-[11px] font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                        Accuracy: ±{Math.round(gpsAccuracy)}m • Timestamp: {gpsTimestamp}
                      </span>
                    )}
                  </div>

                  {/* Map Picker Component */}
                  <MapPicker
                    location={gpsLocation}
                    onLocationChange={(newLoc) => {
                      setGpsLocation({ lat: newLoc.lat, lng: newLoc.lng });
                      if (newLoc.address) setAddressText(newLoc.address);
                    }}
                    gpsStatus={gpsStatus}
                  />

                  <div className="mt-2 relative">
                    <input
                      type="text"
                      value={addressText}
                      onChange={(e) => setAddressText(e.target.value)}
                      placeholder="Real street address or landmark"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 pr-8"
                    />
                    {isLocatingAddress && (
                      <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                    )}
                  </div>
                </div>

                {/* Citizen Contact Info */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-700" /> Reporter Contact Details (Optional)
                    </h4>
                    <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                      <Lock className="w-3 h-3 text-emerald-600" /> Rescuer Only
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Your Name"
                      className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={reporterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      placeholder="Phone Number (e.g. +91 98765 43210)"
                      className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={privacyConsent}
                      onChange={(e) => setPrivacyConsent(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <span>Allow verified rescuers to contact me regarding rescue coordination.</span>
                  </label>
                </div>

                {/* Form Navigation Buttons */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                  >
                    ← Back to Photo & AI
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-gradient-to-r from-red-600 to-emerald-800 hover:from-red-700 hover:to-emerald-900 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 transform active:scale-95"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Submitting Report...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" /> Submit Emergency Report
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}

            {step === 3 && submittedCase && (
              <motion.div
                key="report-step-3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                className="text-center py-8 space-y-6"
              >
                <div className="flex justify-center">
                  <SuccessCheckmark size={68} />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-extrabold font-heading text-slate-900">
                    Report Logged in Real-Time Database!
                  </h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    Your report has been broadcast to verified animal rescuers with real GPS coordinates.
                  </p>
                </div>

                {/* Tracking Code Box */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18, duration: 0.3, ease: EASE_SMOOTH }}
                  className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 max-w-sm mx-auto shadow-sm"
                >
                  <p className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider">Your Incident Tracking Code</p>
                  <p className="text-3xl font-extrabold font-mono text-emerald-900 my-1">
                    {submittedCase.trackingCode}
                  </p>
                  <p className="text-[10px] text-emerald-700">Save this code to check status updates.</p>
                </motion.div>

                <div className="pt-4 flex justify-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onClose}
                    className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition-colors"
                  >
                    Done & Close Window
                  </motion.button>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Direct Live Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapturePhoto={handleCapturedCameraPhoto}
      />
    </>
  );
}
