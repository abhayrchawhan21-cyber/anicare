import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { addAdoptionListing } from '../../services/adoptionService';
import { reverseGeocode } from '../../services/dbService';
import CameraCaptureModal from '../Citizen/CameraCaptureModal';
import { EASE_SMOOTH, SuccessCheckmark } from '../Motion/MotionPrimitives';
import confetti from 'canvas-confetti';
import { 
  X, 
  Camera, 
  Upload, 
  MapPin, 
  Navigation, 
  ShieldCheck, 
  HeartHandshake, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Trash2, 
  RefreshCw,
  Info,
  Sparkles
} from 'lucide-react';

export default function ListAnimalModal({ isOpen, onClose, onListingCreated }) {
  const { user, isAuthenticated } = useAuth();

  // Form State
  const [animalName, setAnimalName] = useState('');
  const [animalCategory, setAnimalCategory] = useState('Dog');
  const [ageGroup, setAgeGroup] = useState('Young');
  const [gender, setGender] = useState('Male');
  const [demandPrice, setDemandPrice] = useState('Negligible (₹0 - Free)');
  const [healthCondition, setHealthCondition] = useState('Healthy & active');
  const [vaccinationStatus, setVaccinationStatus] = useState('Vaccinated');
  const [description, setDescription] = useState('');
  const [adoptionRequirements, setAdoptionRequirements] = useState('');
  const [responsibleEntity, setResponsibleEntity] = useState(user?.organization || 'Individual Caregiver');
  
  // Donor / Contact State
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [showContactPublicly, setShowContactPublicly] = useState(true);

  // Photos State
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);

  // GPS & Location State
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'locating' | 'granted' | 'denied'
  const [locationText, setLocationText] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Status & Validation
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState(null);

  // Auto-fill user contact info if user changes
  useEffect(() => {
    if (user) {
      if (!contactName) setContactName(user.displayName || '');
      if (!contactPhone) setContactPhone(user.phone || '');
      if (!contactEmail) setContactEmail(user.email || '');
      if (!responsibleEntity || responsibleEntity === 'Individual Caregiver') {
        setResponsibleEntity(user.organization || 'Individual Caregiver');
      }
    }
  }, [user]);

  // Request GPS coordinates on open
  useEffect(() => {
    if (isOpen) {
      handleFetchGpsLocation();
    }
  }, [isOpen]);

  const handleFetchGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }

    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLatitude(lat);
        setLongitude(lng);
        setGpsAccuracy(Math.round(pos.coords.accuracy));
        setGpsStatus('granted');

        // Reverse geocode to street address
        setIsGeocoding(true);
        const street = await reverseGeocode(lat, lng);
        if (street) {
          setLocationText(street);
        } else {
          setLocationText(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
        setIsGeocoding(false);
      },
      (err) => {
        console.warn("Geolocation denied or error:", err);
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Handle Photo selection from gallery
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (JPEG, PNG, WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 8MB. Please select a smaller photo.');
      return;
    }

    setPhotoFile(file);
    setErrorMessage('');

    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhotoDataUrl(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCaptureCameraSnapshot = (dataUrl) => {
    setPhotoDataUrl(dataUrl);
    setPhotoFile(null);
    setErrorMessage('');
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl('');
    setPhotoFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Field Validations
    if (!animalName.trim()) {
      setErrorMessage('Animal name is required.');
      return;
    }
    if (!photoDataUrl) {
      setErrorMessage('Please provide at least one photograph of the animal.');
      return;
    }
    if (!locationText.trim()) {
      setErrorMessage('Location area or street name is required.');
      return;
    }
    if (!contactPhone.trim() && !contactEmail.trim()) {
      setErrorMessage('Please provide either a contact phone number or email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newListing = await addAdoptionListing({
        animalName: animalName.trim(),
        animalCategory,
        ageGroup,
        gender,
        demandPrice: demandPrice || 'Negligible (₹0 - Free)',
        donorName: contactName || user?.displayName || 'Animal Donor',
        donorPhone: contactPhone || user?.phone || '',
        donorAddress: locationText || 'Bangalore, Karnataka',
        healthCondition,
        vaccinationStatus,
        description,
        adoptionRequirements,
        responsibleEntity,
        contactName,
        contactPhone,
        contactEmail,
        showContactPublicly: true,
        image: photoFile || photoDataUrl,
        location: locationText,
        latitude,
        longitude
      }, user);

      setSuccessData(newListing);
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Confetti silent fallback
      }

      if (onListingCreated) onListingCreated(newListing);
    } catch (err) {
      console.error("Listing creation failed:", err);
      setErrorMessage(err.message || 'Failed to submit animal listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseAndReset = () => {
    setAnimalName('');
    setDescription('');
    setAdoptionRequirements('');
    setPhotoDataUrl('');
    setPhotoFile(null);
    setSuccessData(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.28, ease: EASE_SMOOTH }}
            className="relative w-full max-w-2xl bg-[#fdfcf7] rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-6 text-slate-800"
          >
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-emerald-300 shadow">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg font-heading tracking-tight">List an Animal for Adoption</h3>
              <p className="text-[11px] text-emerald-200">Connect homeless animals with loving, verified families</p>
            </div>
          </div>

          <button
            onClick={handleCloseAndReset}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-5">
          
          {/* SUCCESS SCREEN */}
          {successData ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, ease: EASE_SMOOTH }}
              className="py-8 text-center space-y-4"
            >
              <div className="flex justify-center">
                <SuccessCheckmark size={64} />
              </div>

              <div className="space-y-1">
                <h4 className="text-xl font-extrabold text-slate-900 font-heading">
                  🎉 Animal Listed for Adoption!
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  <strong>{successData.animalName}</strong>'s profile is now live in the Adopt List under listing code <span className="font-mono text-emerald-800 font-bold">#{successData.listingId}</span>.
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-900 max-w-md mx-auto text-left space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-950">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Live in the Adoption Catalog</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Adopters can now view <strong>{successData.animalName}</strong>'s details and express interest. Once adoption is confirmed, the animal will automatically be marked as adopted and removed from the active list.
                </p>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCloseAndReset}
                  className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition-transform active:scale-95 flex items-center gap-1.5"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>View in Adopt List</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              
              {/* Alert message if any */}
              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* 1. PHOTO CAPTURE & UPLOAD */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <label className="block text-xs font-bold text-slate-900">
                  Animal Photograph *
                </label>
                
                {photoDataUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border border-emerald-200 max-h-64 bg-slate-100 flex items-center justify-center">
                    <img
                      src={photoDataUrl}
                      alt="Animal Preview"
                      className="w-full h-56 object-cover"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md transition-colors"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Live Camera Option */}
                    <button
                      type="button"
                      onClick={() => setIsCameraModalOpen(true)}
                      className="p-4 border-2 border-dashed border-emerald-300 hover:border-emerald-600 bg-emerald-50/50 hover:bg-emerald-50 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Camera className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-slate-800">Use Device Camera</span>
                      <span className="text-[10px] text-slate-500">Capture direct photo snapshot</span>
                    </button>

                    {/* Gallery / File Picker Option */}
                    <label className="p-4 border-2 border-dashed border-slate-300 hover:border-emerald-600 bg-slate-50 hover:bg-emerald-50/50 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5 text-emerald-700" />
                      </div>
                      <span className="font-bold text-slate-800">Select from Gallery</span>
                      <span className="text-[10px] text-slate-500">Supports JPG, PNG, WebP (max 8MB)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* 2. BASIC ANIMAL INFORMATION */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Animal Information
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Animal Name *</label>
                    <input
                      type="text"
                      required
                      value={animalName}
                      onChange={(e) => setAnimalName(e.target.value)}
                      placeholder="e.g. Bruno, Bella, Kaalu"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category / Species *</label>
                    <select
                      value={animalCategory}
                      onChange={(e) => setAnimalCategory(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Squirrel">Squirrel</option>
                      <option value="Cow">Cow</option>
                      <option value="Other">Other Animal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Age Group *</label>
                    <select
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    >
                      <option value="Baby">Baby (Pup / Kitten / Calf)</option>
                      <option value="Young">Young (6 months - 2 years)</option>
                      <option value="Adult">Adult (2 - 7 years)</option>
                      <option value="Senior">Senior (7+ years)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Unknown">Unknown / Not Determined</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Demand Price / Adoption Fee *</label>
                    <select
                      value={demandPrice}
                      onChange={(e) => setDemandPrice(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none font-bold text-emerald-900"
                    >
                      <option value="Negligible (₹0 - Free)">Negligible (₹0 - Free Adoption)</option>
                      <option value="Negligible (₹150 - Treats & Care)">Negligible (₹150 - Treats & Care)</option>
                      <option value="Negligible (₹250 - Vaccination Subsidy)">Negligible (₹250 - Vaccination Subsidy)</option>
                      <option value="Negligible (₹500 - Medical Care)">Negligible (₹500 - Medical Care)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Vaccination Status *</label>
                    <select
                      value={vaccinationStatus}
                      onChange={(e) => setVaccinationStatus(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    >
                      <option value="Vaccinated">Fully Vaccinated</option>
                      <option value="Partially Vaccinated">Partially Vaccinated</option>
                      <option value="Not Vaccinated">Not Yet Vaccinated</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Health & Medical Condition</label>
                    <input
                      type="text"
                      value={healthCondition}
                      onChange={(e) => setHealthCondition(e.target.value)}
                      placeholder="e.g. Dewormed, healthy, recovered from paw cut"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Personality & Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe their personality, temperament, friendly behavior with other pets or humans..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Adoption Requirements / Ideal Home</label>
                  <input
                    type="text"
                    value={adoptionRequirements}
                    onChange={(e) => setAdoptionRequirements(e.target.value)}
                    placeholder="e.g. Patient adopter, secure enclosure, indoor only"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              {/* 3. LOCATION & REAL GPS COORDINATES */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-700" />
                    <span>Animal Location & Coordinates</span>
                  </h4>

                  <button
                    type="button"
                    onClick={handleFetchGpsLocation}
                    className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
                  >
                    <Navigation className="w-3 h-3 text-emerald-600" />
                    {gpsStatus === 'locating' ? 'Acquiring GPS...' : 'Re-Detect GPS'}
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Location Area / Address *</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={locationText}
                      onChange={(e) => setLocationText(e.target.value)}
                      placeholder="e.g. Green Park, Sector 4, New Delhi"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                    {isGeocoding && (
                      <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-3 top-3" />
                    )}
                  </div>
                </div>

                {/* GPS Coordinates pill */}
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="text-[11px] text-slate-600">
                    {latitude && longitude ? (
                      <span className="font-mono text-emerald-800 font-bold">
                        GPS: {latitude.toFixed(5)}, {longitude.toFixed(5)} {gpsAccuracy && `(±${gpsAccuracy}m)`}
                      </span>
                    ) : (
                      <span className="text-amber-700">GPS permission not granted. Manual location used.</span>
                    )}
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    gpsStatus === 'granted' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {gpsStatus === 'granted' ? 'GPS Locked' : 'Manual Address'}
                  </span>
                </div>
              </div>

              {/* 4. DONOR & CONTACT DETAILS (DISPLAYED ON ANIMAL PROFILE) */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <span>Animal Donor & Caregiver Contact Details</span>
                  </h4>
                  <span className="text-[10px] text-emerald-800 bg-emerald-50 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                    Publicly Displayed on Card
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Donor / Caregiver Name *</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Donor Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Shelter / Organization (Optional)</label>
                    <input
                      type="text"
                      value={responsibleEntity}
                      onChange={(e) => setResponsibleEntity(e.target.value)}
                      placeholder="e.g. Independent Caregiver / NGO"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="caregiver@example.org"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 flex items-center gap-2">
                  <span>ℹ️</span>
                  <span>
                    Your phone number and the address specified above will be displayed on the animal profile so loving adopters can directly get in touch with you.
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseAndReset}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Listing to Database...</span>
                    </>
                  ) : (
                    <>
                      <HeartHandshake className="w-4 h-4" />
                      <span>List Animal for Adoption</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>
          </motion.div>

          {/* Embedded Live Camera Modal */}
          <CameraCaptureModal
            isOpen={isCameraModalOpen}
            onClose={() => setIsCameraModalOpen(false)}
            onCapturePhoto={handleCaptureCameraSnapshot}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

