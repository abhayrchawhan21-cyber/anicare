import { db, isFirebaseConfigured } from '../config/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';

// Local Storage Keys for offline / demo mode
const STORAGE_KEYS = {
  CASES: 'anicare_cases_db_real_v2',
  RESCUERS: 'anicare_rescuers_db_real_v2',
  ORGANIZATIONS: 'anicare_orgs_db_real_v2'
};

export const RESCUE_STATUS_STEPS = [
  'Request Received',
  'Rescuer Assigned',
  'On The Way',
  'Animal Rescued',
  'Medical Treatment',
  'Rescue Completed'
];

export function normalizeCaseStatus(status) {
  const map = {
    'Report Submitted': 'Request Received',
    'Responder Notified': 'Request Received',
    'Case Accepted': 'Rescuer Assigned',
    'Rescue in Progress': 'On The Way',
    'Veterinary/Rescue Assistance': 'Medical Treatment',
    'Case Resolved': 'Rescue Completed'
  };
  return map[status] || status || 'Request Received';
}

export function isCaseCompleted(status) {
  const norm = normalizeCaseStatus(status);
  return norm === 'Rescue Completed';
}

export const INITIAL_BANGALORE_CASES = [
  {
    id: 'ANI-2026-1001',
    trackingCode: 'ANI-2026-1001',
    animalType: 'Dog',
    animalSubcategory: 'Indie Street Dog',
    injuryDescription: 'Hit by a speeding two-wheeler near 100ft Road signal. Visible limp on hind right leg and minor bleeding.',
    emergencyNotes: 'Resting near the corner bakery shade, responsive and drinking water.',
    urgency: 'High',
    status: 'Rescuer Assigned',
    reporterId: 'demo-citizen-101',
    reporterName: 'Aarav Sharma',
    reporterPhone: '+91 98765 43210',
    reporterEmail: 'citizen@anicare.org',
    privacyConsent: true,
    latitude: 12.9784,
    longitude: 77.6408,
    address: '100 Feet Road, Indiranagar, Bangalore',
    gpsAccuracy: 8,
    createdAt: '2026-12-06T06:30:00.000Z',
    updatedAt: '2026-12-06T07:10:00.000Z',
    photoUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80',
    aiAssessment: {
      probableCategory: 'Dog (Canine)',
      visibleInjuries: ['Hind Limb Trauma', 'Superficial Abrasion'],
      urgencyLevel: 'High',
      confidenceScore: 0.94,
      analysisMode: 'AniCare Vision Triaging',
      disclaimer: 'Preliminary triaging assistance only.'
    },
    assignedRescuerId: 'demo-rescuer-202',
    assignedRescuerName: 'Priya Varma (Pawsitive Care Wildlife NGO)',
    assignedRescuerPhone: '+91 91234 56789',
    medicalCondition: 'Stabilized pending X-ray evaluation',
    medicalUpdates: [
      { timestamp: '2026-12-06T07:10:00.000Z', condition: 'Conscious & Responsive', note: 'First-aid team assigned with orthopedic splint kit.', updatedBy: 'Priya Varma' }
    ],
    rejectedByRescuers: [],
    timeline: [
      { status: 'Request Received', timestamp: '2026-12-06T06:30:00.000Z', note: 'Citizen emergency report logged with GPS lock.' },
      { status: 'Rescuer Assigned', timestamp: '2026-12-06T07:10:00.000Z', note: 'Assigned to Priya Varma. Trauma ambulance dispatched.' }
    ]
  },
  {
    id: 'ANI-2026-1002',
    trackingCode: 'ANI-2026-1002',
    animalType: 'Bird',
    animalSubcategory: 'Black Kite (Avian)',
    injuryDescription: 'Entangled in synthetic kite string (manja) on low tree branch near park gate; unable to open left wing.',
    emergencyNotes: 'Near Jayanagar 4th Block Park south gate. Needs pole net rescue.',
    urgency: 'High',
    status: 'Request Received',
    reporterId: 'demo-citizen-102',
    reporterName: 'Meera Nair',
    reporterPhone: '+91 99001 44556',
    reporterEmail: 'meera@anicare.org',
    privacyConsent: true,
    latitude: 12.9250,
    longitude: 77.5938,
    address: '4th Block, Jayanagar, Bangalore',
    gpsAccuracy: 12,
    createdAt: '2026-12-06T07:45:00.000Z',
    updatedAt: '2026-12-06T07:45:00.000Z',
    photoUrl: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=800&q=80',
    aiAssessment: {
      probableCategory: 'Bird (Avian)',
      visibleInjuries: ['Wing Entanglement', 'Possible Manja Laceration'],
      urgencyLevel: 'High',
      confidenceScore: 0.91,
      analysisMode: 'AniCare Vision Triaging',
      disclaimer: 'Preliminary triaging assistance only.'
    },
    assignedRescuerId: null,
    assignedRescuerName: null,
    assignedRescuerPhone: null,
    rejectedByRescuers: [],
    timeline: [
      { status: 'Request Received', timestamp: '2026-12-06T07:45:00.000Z', note: 'Avian emergency alert broadcast to nearby rescuers.' }
    ]
  },
  {
    id: 'ANI-2026-1003',
    trackingCode: 'ANI-2026-1003',
    animalType: 'Cat',
    animalSubcategory: 'Street Kitten',
    injuryDescription: 'Trapped inside storm drain culvert since morning, mildly dehydrated and shivering.',
    emergencyNotes: 'Opposite Sony World Signal pedestrian crossing, Koramangala.',
    urgency: 'Medium',
    status: 'Request Received',
    reporterId: 'demo-citizen-101',
    reporterName: 'Aarav Sharma',
    reporterPhone: '+91 98765 43210',
    reporterEmail: 'citizen@anicare.org',
    privacyConsent: true,
    latitude: 12.9352,
    longitude: 77.6245,
    address: '4th Block, Koramangala, Bangalore',
    gpsAccuracy: 9,
    createdAt: '2026-12-06T08:15:00.000Z',
    updatedAt: '2026-12-06T08:15:00.000Z',
    photoUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
    aiAssessment: {
      probableCategory: 'Cat (Feline)',
      visibleInjuries: ['Dehydration', 'Entrapment Stress'],
      urgencyLevel: 'Medium',
      confidenceScore: 0.89,
      analysisMode: 'AniCare Vision Triaging',
      disclaimer: 'Preliminary triaging assistance only.'
    },
    assignedRescuerId: null,
    assignedRescuerName: null,
    assignedRescuerPhone: null,
    rejectedByRescuers: [],
    timeline: [
      { status: 'Request Received', timestamp: '2026-12-06T08:15:00.000Z', note: 'Report logged. Awaiting rescuer acceptance.' }
    ]
  },
  {
    id: 'ANI-2026-1004',
    trackingCode: 'ANI-2026-1004',
    animalType: 'Cattle',
    animalSubcategory: 'Stray Calf',
    injuryDescription: 'Suspected plastic waste ingestion and bloating, lethargic near roadside market.',
    emergencyNotes: 'Old Town Vegetable Market corner, Yelahanka.',
    urgency: 'Medium',
    status: 'Medical Treatment',
    reporterId: 'demo-citizen-103',
    reporterName: 'Karthik Gowda',
    reporterPhone: '+91 97400 88221',
    reporterEmail: 'karthik@anicare.org',
    privacyConsent: true,
    latitude: 13.1007,
    longitude: 77.5963,
    address: 'Old Town, Yelahanka, Bangalore',
    gpsAccuracy: 15,
    createdAt: '2026-12-05T14:00:00.000Z',
    updatedAt: '2026-12-06T06:00:00.000Z',
    photoUrl: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
    aiAssessment: {
      probableCategory: 'Cattle (Large Animal)',
      visibleInjuries: ['Abdominal Bloat', 'Lethargy'],
      urgencyLevel: 'Medium',
      confidenceScore: 0.86,
      analysisMode: 'AniCare Vision Triaging',
      disclaimer: 'Preliminary triaging assistance only.'
    },
    assignedRescuerId: 'demo-rescuer-202',
    assignedRescuerName: 'Priya Varma (Pawsitive Care Wildlife NGO)',
    assignedRescuerPhone: '+91 91234 56789',
    medicalCondition: 'IV fluids administered at KVAFSU Hebbal',
    medicalUpdates: [
      { timestamp: '2026-12-06T06:00:00.000Z', condition: 'Recovering Steadily', note: 'Transferred to Veterinary College Hospital Hebbal for rumen care.', updatedBy: 'Priya Varma' }
    ],
    rejectedByRescuers: [],
    timeline: [
      { status: 'Request Received', timestamp: '2026-12-05T14:00:00.000Z', note: 'Report submitted by citizen.' },
      { status: 'Rescuer Assigned', timestamp: '2026-12-05T14:20:00.000Z', note: 'Large animal ambulance dispatched.' },
      { status: 'On The Way', timestamp: '2026-12-05T14:35:00.000Z', note: 'Team en route to Yelahanka Old Town.' },
      { status: 'Animal Rescued', timestamp: '2026-12-05T15:10:00.000Z', note: 'Calf safely loaded into rescue transport.' },
      { status: 'Medical Treatment', timestamp: '2026-12-06T06:00:00.000Z', note: 'Receiving veterinary IV and digestive care.' }
    ]
  },
  {
    id: 'ANI-2026-1005',
    trackingCode: 'ANI-2026-1005',
    animalType: 'Dog',
    animalSubcategory: 'Senior Indie Dog',
    injuryDescription: 'Severe summer heatstroke exhaustion and dehydration near bus stand.',
    emergencyNotes: 'Provided wet towel cooling until ambulance arrived.',
    urgency: 'Low',
    status: 'Rescue Completed',
    reporterId: 'demo-citizen-101',
    reporterName: 'Aarav Sharma',
    reporterPhone: '+91 98765 43210',
    reporterEmail: 'citizen@anicare.org',
    privacyConsent: true,
    latitude: 12.9121,
    longitude: 77.6446,
    address: 'Sector 2, HSR Layout, Bangalore',
    gpsAccuracy: 7,
    createdAt: '2026-12-04T11:20:00.000Z',
    updatedAt: '2026-12-05T16:00:00.000Z',
    photoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    aiAssessment: {
      probableCategory: 'Dog (Canine)',
      visibleInjuries: ['Heat Exhaustion', 'Mild Dehydration'],
      urgencyLevel: 'Low',
      confidenceScore: 0.92,
      analysisMode: 'AniCare Vision Triaging',
      disclaimer: 'Preliminary triaging assistance only.'
    },
    assignedRescuerId: 'demo-rescuer-202',
    assignedRescuerName: 'Priya Varma (Pawsitive Care Wildlife NGO)',
    assignedRescuerPhone: '+91 91234 56789',
    medicalCondition: 'Fully hydrated & discharged to shelter',
    rejectedByRescuers: [],
    timeline: [
      { status: 'Request Received', timestamp: '2026-12-04T11:20:00.000Z', note: 'Citizen logged heatstroke case.' },
      { status: 'Rescuer Assigned', timestamp: '2026-12-04T11:30:00.000Z', note: 'Priya Varma accepted case.' },
      { status: 'On The Way', timestamp: '2026-12-04T11:40:00.000Z', note: 'Rapid response unit en route.' },
      { status: 'Animal Rescued', timestamp: '2026-12-04T12:05:00.000Z', note: 'Cooling electrolytes administered on-site.' },
      { status: 'Medical Treatment', timestamp: '2026-12-04T13:00:00.000Z', note: 'Observation at Sudheeksha Pet Hospital.' },
      { status: 'Rescue Completed', timestamp: '2026-12-05T16:00:00.000Z', note: 'Stabilized and safely placed in foster shelter.' }
    ]
  },
  {
    id: 'ANI-2026-1006',
    trackingCode: 'ANI-2026-1006',
    animalType: 'Wildlife',
    animalSubcategory: 'Indian Palm Squirrel',
    injuryDescription: 'Fallen from tall rain tree nest during gusty wind, unable to climb back.',
    emergencyNotes: 'Kept warm in ventilated shoebox near EPIP Zone main gate.',
    urgency: 'Low',
    status: 'On The Way',
    reporterId: 'demo-citizen-101',
    reporterName: 'Aarav Sharma',
    reporterPhone: '+91 98765 43210',
    reporterEmail: 'citizen@anicare.org',
    privacyConsent: true,
    latitude: 12.9698,
    longitude: 77.7499,
    address: 'EPIP Zone, Whitefield, Bangalore',
    gpsAccuracy: 10,
    createdAt: '2026-12-06T07:55:00.000Z',
    updatedAt: '2026-12-06T08:10:00.000Z',
    photoUrl: 'https://images.unsplash.com/photo-1507666405895-422eee7d517f?auto=format&fit=crop&w=800&q=80',
    aiAssessment: {
      probableCategory: 'Wildlife (Small Mammal)',
      visibleInjuries: ['Minor Fall Shock'],
      urgencyLevel: 'Low',
      confidenceScore: 0.88,
      analysisMode: 'AniCare Vision Triaging',
      disclaimer: 'Preliminary triaging assistance only.'
    },
    assignedRescuerId: 'demo-rescuer-202',
    assignedRescuerName: 'Priya Varma (Pawsitive Care Wildlife NGO)',
    assignedRescuerPhone: '+91 91234 56789',
    rejectedByRescuers: [],
    timeline: [
      { status: 'Request Received', timestamp: '2026-12-06T07:55:00.000Z', note: 'Report submitted by Aarav Sharma.' },
      { status: 'Rescuer Assigned', timestamp: '2026-12-06T08:02:00.000Z', note: 'Assigned to Priya Varma.' },
      { status: 'On The Way', timestamp: '2026-12-06T08:10:00.000Z', note: 'Responder approaching Whitefield EPIP Zone.' }
    ]
  }
];

export const INITIAL_BANGALORE_RESCUERS = [
  {
    id: 'demo-rescuer-202',
    name: 'Priya Varma',
    email: 'priya@pawsitivecare.org',
    phone: '+91 91234 56789',
    organization: 'Pawsitive Care Wildlife NGO',
    role: 'Registered Rescuer',
    status: 'Approved',
    verifiedCertificate: 'CERT-BLR-8421',
    operatingZone: 'Indiranagar, Koramangala & HSR Grid',
    specialization: ['Dogs', 'Cats', 'Avian Rescue', 'Wildlife'],
    completedRescues: 42,
    activeCasesCount: 3,
    ambulanceStatus: 'Available',
    joinedDate: '2025-11-20'
  },
  {
    id: 'demo-rescuer-pending-203',
    name: 'Rahul Verma',
    email: 'rahul@delhirescue.org',
    phone: '+91 98111 22334',
    organization: 'Whitefield Stray Animal Relief',
    role: 'Registered Rescuer',
    status: 'Pending',
    verifiedCertificate: 'CERT-BLR-3190',
    operatingZone: 'Whitefield & KR Puram Grid',
    specialization: ['Dogs', 'Emergency First Aid'],
    completedRescues: 0,
    activeCasesCount: 0,
    ambulanceStatus: 'Offline',
    joinedDate: '2026-03-01'
  },
  {
    id: 'rescuer-blr-204',
    name: 'Dr. Kavitha Rao',
    email: 'kavitha@cupablr.org',
    phone: '+91 98455 77112',
    organization: 'CUPA Trauma & Rescue Centre',
    role: 'Registered Rescuer',
    status: 'Approved',
    verifiedCertificate: 'CERT-KVAFSU-9012',
    operatingZone: 'Hebbal, Yelahanka & Malleshwaram',
    specialization: ['Trauma Surgery', 'Cattle', 'Dogs'],
    completedRescues: 67,
    activeCasesCount: 1,
    ambulanceStatus: 'Available',
    joinedDate: '2025-09-14'
  },
  {
    id: 'rescuer-blr-205',
    name: 'Arjun Menon',
    email: 'arjun.menon@careblr.org',
    phone: '+91 99022 65431',
    organization: 'CARE Volunteer Squad',
    role: 'Registered Rescuer',
    status: 'Pending',
    verifiedCertificate: 'CERT-BLR-4520',
    operatingZone: 'Jayanagar & BTM Layout',
    specialization: ['Cats', 'Birds'],
    completedRescues: 0,
    activeCasesCount: 0,
    ambulanceStatus: 'Offline',
    joinedDate: '2026-11-28'
  }
];

export function initializeCasesAndRescuersStorage() {
  try {
    const existingCases = localStorage.getItem(STORAGE_KEYS.CASES);
    if (!existingCases || JSON.parse(existingCases).length === 0) {
      localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(INITIAL_BANGALORE_CASES));
    }
    const existingRescuers = localStorage.getItem(STORAGE_KEYS.RESCUERS);
    if (!existingRescuers || JSON.parse(existingRescuers).length === 0) {
      localStorage.setItem(STORAGE_KEYS.RESCUERS, JSON.stringify(INITIAL_BANGALORE_RESCUERS));
    }
  } catch (e) {
    console.warn('Could not seed initial cases/rescuers:', e);
  }
}

initializeCasesAndRescuersStorage();

const EVENT_DB_UPDATE = 'anicare_db_changed';

function notifyLocalChange() {
  window.dispatchEvent(new CustomEvent(EVENT_DB_UPDATE));
}

/**
 * Reverse Geocodes lat/lng into a real street address using OpenStreetMap Nominatim API
 */
export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
      headers: {
        'Accept-Language': 'en'
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.display_name || null;
  } catch (err) {
    console.warn("Reverse geocoding warning:", err);
    return null;
  }
}

/**
 * Calculates Haversine distance in kilometers between two GPS coordinates
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Radius of earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal place
}

// ==========================================
// 1. CASE REPORTS MANAGEMENT (REAL DATA ONLY)
// ==========================================

export async function addCaseReport(reportData) {
  const newId = `ANI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();
  
  // Real Address reverse lookup if not provided
  let address = reportData.address || "";
  if ((!address || address.includes("GPS Coordinates")) && reportData.latitude && reportData.longitude) {
    const realAddress = await reverseGeocode(reportData.latitude, reportData.longitude);
    if (realAddress) address = realAddress;
  }
  if (!address) {
    address = `Lat: ${parseFloat(reportData.latitude).toFixed(5)}, Lng: ${parseFloat(reportData.longitude).toFixed(5)}`;
  }

  const caseRecord = {
    id: newId,
    trackingCode: newId,
    animalType: reportData.animalType || "Dog",
    animalSubcategory: reportData.animalSubcategory || `${reportData.animalType} (Street)`,
    injuryDescription: reportData.injuryDescription || "",
    emergencyNotes: reportData.emergencyNotes || "",
    urgency: reportData.urgency || reportData.aiAssessment?.urgencyLevel || "Medium",
    status: "Request Received", // Initial status sequence step 1
    reporterId: reportData.reporterId || null,
    reporterName: reportData.reporterName || "Anonymous Citizen",
    reporterPhone: reportData.reporterPhone || "",
    reporterEmail: reportData.reporterEmail || "",
    privacyConsent: Boolean(reportData.privacyConsent),
    latitude: parseFloat(reportData.latitude),
    longitude: parseFloat(reportData.longitude),
    address: address,
    gpsAccuracy: Math.round(reportData.gpsAccuracy || 10),
    createdAt: now,
    updatedAt: now,
    photoUrl: reportData.photoUrl || "",
    aiAssessment: reportData.aiAssessment || null,
    assignedRescuerId: null,
    assignedRescuerName: null,
    assignedRescuerPhone: null,
    medicalCondition: "Awaiting field triage",
    medicalUpdates: [],
    rejectedByRescuers: [],
    timeline: [
      {
        status: "Request Received",
        timestamp: now,
        note: "Citizen emergency report logged into AniCare response grid and broadcast to nearby rescuers."
      }
    ]
  };

  if (isFirebaseConfigured && db) {
    try {
      const docRef = await addDoc(collection(db, "cases"), {
        ...caseRecord,
        createdAtServer: serverTimestamp()
      });
      caseRecord.id = docRef.id;
    } catch (err) {
      console.warn("Firestore save error, saving locally:", err);
    }
  }

  // Local storage real persistence
  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const updatedCases = [caseRecord, ...existingCases];
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(updatedCases));
  notifyLocalChange();

  return caseRecord;
}

export function subscribeToCases(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "cases"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreCases = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreCases);
      }, (err) => {
        console.warn("Firestore snapshot error, reading local storage:", err);
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
        callback(local);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Firestore subscription error:", err);
    }
  }

  // Local Storage Event Subscription
  const handleStorageChange = () => {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
    callback(local);
  };

  handleStorageChange();
  window.addEventListener(EVENT_DB_UPDATE, handleStorageChange);
  window.addEventListener('storage', handleStorageChange);

  return () => {
    window.removeEventListener(EVENT_DB_UPDATE, handleStorageChange);
    window.removeEventListener('storage', handleStorageChange);
  };
}

/**
 * Optimistic Case Acceptance to prevent simultaneous acceptance by multiple rescuers
 */
export async function acceptCase(caseId, rescuer) {
  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const caseIndex = existingCases.findIndex(c => c.id === caseId || c.trackingCode === caseId);

  if (caseIndex === -1) {
    throw new Error("Case record not found.");
  }

  const targetCase = existingCases[caseIndex];

  // Prevent duplicate acceptance check
  const normalizedStatus = normalizeCaseStatus(targetCase.status);
  if (targetCase.assignedRescuerId && targetCase.assignedRescuerId !== rescuer.id && normalizedStatus !== "Request Received") {
    throw new Error(`This case has already been accepted by rescuer "${targetCase.assignedRescuerName}".`);
  }

  const now = new Date().toISOString();
  const updatedCase = {
    ...targetCase,
    status: "Rescuer Assigned",
    assignedRescuerId: rescuer.id,
    assignedRescuerName: rescuer.name + (rescuer.organization ? ` (${rescuer.organization})` : ''),
    assignedRescuerPhone: rescuer.phone || "",
    updatedAt: now,
    timeline: [
      ...(targetCase.timeline || []),
      {
        status: "Rescuer Assigned",
        timestamp: now,
        note: `Accepted by ${rescuer.name}. Dispatch unit assigned.`
      }
    ]
  };

  existingCases[caseIndex] = updatedCase;
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(existingCases));
  notifyLocalChange();

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "cases", caseId);
      await updateDoc(docRef, {
        status: updatedCase.status,
        assignedRescuerId: updatedCase.assignedRescuerId,
        assignedRescuerName: updatedCase.assignedRescuerName,
        assignedRescuerPhone: updatedCase.assignedRescuerPhone,
        updatedAt: now,
        timeline: updatedCase.timeline
      });
    } catch (err) {
      console.warn("Firestore update error:", err);
    }
  }

  return updatedCase;
}

/**
 * Update Rescue Workflow Status
 */
export async function updateCaseStatus(caseId, nextStatus, noteText = "") {
  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const caseIndex = existingCases.findIndex(c => c.id === caseId || c.trackingCode === caseId);

  if (caseIndex === -1) {
    throw new Error("Case record not found.");
  }

  const targetCase = existingCases[caseIndex];
  const now = new Date().toISOString();

  const statusNoteMap = {
    "Request Received": "Emergency report logged into dispatch queue.",
    "Rescuer Assigned": "Rescue unit assigned to the incident.",
    "On The Way": "Rescue team & ambulance en route to incident GPS location.",
    "Animal Rescued": "Animal safely rescued and secured from danger zone.",
    "Medical Treatment": "Animal undergoing active veterinary diagnosis and treatment.",
    "Rescue Completed": "Rescue completed. Animal stabilized, rehabilitated, or placed in safe care.",
    "Rescue in Progress": "Rescue team dispatched and en route to GPS coordinates.",
    "Veterinary/Rescue Assistance": "Animal safely secured and undergoing active medical/shelter care.",
    "Case Resolved": "Case fully resolved. Animal stabilized/rehabilitated or released safely."
  };

  const updatedCase = {
    ...targetCase,
    status: nextStatus,
    updatedAt: now,
    timeline: [
      ...(targetCase.timeline || []),
      {
        status: nextStatus,
        timestamp: now,
        note: noteText || statusNoteMap[nextStatus] || `Status updated to ${nextStatus}`
      }
    ]
  };

  existingCases[caseIndex] = updatedCase;
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(existingCases));
  notifyLocalChange();

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "cases", caseId);
      await updateDoc(docRef, {
        status: updatedCase.status,
        updatedAt: now,
        timeline: updatedCase.timeline
      });
    } catch (err) {
      console.warn("Firestore update status error:", err);
    }
  }

  return updatedCase;
}

/**
 * Decline / Pass a rescue request for the current rescuer so other nearby rescuers can pick it up
 */
export async function rejectCase(caseId, rescuerId, reason = "Unavailable in zone") {
  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const caseIndex = existingCases.findIndex(c => c.id === caseId || c.trackingCode === caseId);
  if (caseIndex === -1) throw new Error("Case record not found.");

  const targetCase = existingCases[caseIndex];
  const now = new Date().toISOString();
  const prevRejected = Array.isArray(targetCase.rejectedByRescuers) ? targetCase.rejectedByRescuers : [];

  const updatedCase = {
    ...targetCase,
    rejectedByRescuers: prevRejected.includes(rescuerId) ? prevRejected : [...prevRejected, rescuerId],
    updatedAt: now,
    timeline: [
      ...(targetCase.timeline || []),
      {
        status: normalizeCaseStatus(targetCase.status),
        timestamp: now,
        note: `Request passed to next nearby unit (${reason}).`
      }
    ]
  };

  existingCases[caseIndex] = updatedCase;
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(existingCases));
  notifyLocalChange();
  return updatedCase;
}

/**
 * Log a medical condition / vitals update on an active rescue case
 */
export async function addMedicalUpdate(caseId, medicalNote, medicalCondition = "", rescuerName = "Rescuer") {
  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const caseIndex = existingCases.findIndex(c => c.id === caseId || c.trackingCode === caseId);
  if (caseIndex === -1) throw new Error("Case record not found.");

  const targetCase = existingCases[caseIndex];
  const now = new Date().toISOString();
  const prevUpdates = Array.isArray(targetCase.medicalUpdates) ? targetCase.medicalUpdates : [];

  const updatedCase = {
    ...targetCase,
    medicalCondition: medicalCondition || targetCase.medicalCondition || "Under Observation",
    medicalUpdates: [
      {
        timestamp: now,
        condition: medicalCondition || "Clinical Update",
        note: medicalNote,
        updatedBy: rescuerName
      },
      ...prevUpdates
    ],
    updatedAt: now,
    timeline: [
      ...(targetCase.timeline || []),
      {
        status: normalizeCaseStatus(targetCase.status),
        timestamp: now,
        note: `Medical Update (${medicalCondition || 'Vitals'}): ${medicalNote}`
      }
    ]
  };

  existingCases[caseIndex] = updatedCase;
  localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(existingCases));
  notifyLocalChange();
  return updatedCase;
}

// ==========================================
// 2. RESCUER REGISTRATION & APPROVAL
// ==========================================

export async function registerRescuer(formData) {
  const newRescuer = {
    id: `RESCUER-${Math.floor(100 + Math.random() * 900)}`,
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    organization: formData.organization || "Independent Authorized Volunteer",
    role: "Registered Rescuer",
    status: "Pending", // Needs Admin approval
    verifiedCertificate: formData.verifiedCertificate || `CERT-${Math.floor(1000 + Math.random() * 9000)}`,
    operatingZone: formData.operatingZone || "Local Metropolitan Zone",
    specialization: formData.specialization || ["Dogs", "Cats"],
    completedRescues: 0,
    activeCasesCount: 0,
    joinedDate: new Date().toISOString().split("T")[0]
  };

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "rescuers"), newRescuer);
    } catch (err) {
      console.warn("Firestore add rescuer error:", err);
    }
  }

  const currentRescuers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESCUERS) || "[]");
  currentRescuers.push(newRescuer);
  localStorage.setItem(STORAGE_KEYS.RESCUERS, JSON.stringify(currentRescuers));
  notifyLocalChange();

  return newRescuer;
}

export function subscribeToRescuers(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "rescuers"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreRescuers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreRescuers);
      }, (err) => {
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESCUERS) || "[]");
        callback(local);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Firestore rescuer sub error:", err);
    }
  }

  const handleUpdate = () => {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESCUERS) || "[]");
    callback(local);
  };

  handleUpdate();
  window.addEventListener(EVENT_DB_UPDATE, handleUpdate);
  window.addEventListener('storage', handleUpdate);

  return () => {
    window.removeEventListener(EVENT_DB_UPDATE, handleUpdate);
    window.removeEventListener('storage', handleUpdate);
  };
}

export async function updateRescuerStatus(rescuerId, newStatus) {
  const rescuers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESCUERS) || "[]");
  const idx = rescuers.findIndex(r => r.id === rescuerId);
  let matchedEmail = null;
  if (idx !== -1) {
    rescuers[idx].status = newStatus;
    matchedEmail = rescuers[idx].email;
    localStorage.setItem(STORAGE_KEYS.RESCUERS, JSON.stringify(rescuers));
    notifyLocalChange();
  }

  // Synchronize user registry & active session
  try {
    const users = JSON.parse(localStorage.getItem('anicare_users_registry_v2') || "[]");
    let changed = false;
    users.forEach(u => {
      if ((matchedEmail && u.email?.toLowerCase() === matchedEmail.toLowerCase()) || u.uid === rescuerId) {
        u.rescuerStatus = newStatus;
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem('anicare_users_registry_v2', JSON.stringify(users));
    }

    const currentSession = JSON.parse(localStorage.getItem('anicare_user_session') || "null");
    if (currentSession && ((matchedEmail && currentSession.email?.toLowerCase() === matchedEmail.toLowerCase()) || currentSession.uid === rescuerId)) {
      currentSession.rescuerStatus = newStatus;
      localStorage.setItem('anicare_user_session', JSON.stringify(currentSession));
    }
  } catch (e) {
    console.warn("User registry sync error in updateRescuerStatus:", e);
  }

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "rescuers", rescuerId);
      await updateDoc(docRef, { status: newStatus });
    } catch (err) {
      console.warn("Firestore update rescuer status error:", err);
    }
  }
}

// ==========================================
// 3. ORGANIZATIONS MANAGEMENT
// ==========================================

export const INITIAL_BANGALORE_ORGANIZATIONS = [
  // --- PET HOSPITALS & CLINICS (SCREENSHOT MATCHES) ---
  {
    id: "ORG-BLR-001",
    name: "Sudheeksha Pet Hospital",
    type: "Pet Hospital",
    categoryLabel: "Clinic",
    contactPerson: "Dr. Sudheeksha Rao",
    phone: "+91 99000 12345",
    email: "emergency@sudheekshavet.com",
    address: "24th Main Road, Sector 2, HSR Layout, Bangalore",
    operatingHours: "24x7 Emergency ICU & Surgery",
    latitude: 12.9115,
    longitude: 77.6432,
    bountyPoints: 25,
    progressPercent: 25,
    facilities: [
      "24x7 Emergency Trauma",
      "Digital X-Ray & Ultrasound",
      "Inpatient Pet Ward",
      "Soft Tissue & Orthopedic Surgery",
      "In-House Pet Pharmacy"
    ],
    description: "Multi-specialty emergency pet hospital with round-the-clock veterinary critical care, modern diagnostic lab, and advanced surgical facilities.",
    verified: true
  },
  {
    id: "ORG-BLR-002",
    name: "Cessna Lifeline Veterinary Hospital",
    type: "Pet Hospital",
    categoryLabel: "Clinic",
    contactPerson: "Dr. Pawan Kumar",
    phone: "+91 76763 65365",
    email: "contact@cessnalifeline.com",
    address: "148, Amarjyoti Layout, Intermediate Ring Road, Domlur, Bangalore",
    operatingHours: "24x7 Emergency & Critical Care",
    latitude: 12.9612,
    longitude: 77.6384,
    bountyPoints: 30,
    progressPercent: 85,
    facilities: [
      "24x7 Emergency Critical Care",
      "Canine Blood Bank",
      "CT Scan & Fluoroscopy",
      "Veterinary Dialysis",
      "Dedicated Cat Friendly Ward"
    ],
    description: "State-of-the-art tertiary referral pet hospital offering advanced diagnostics, intensive care, pet ambulance, and surgical oncology.",
    verified: true
  },
  {
    id: "ORG-BLR-003",
    name: "Cartman Animal Hospital & Clinic",
    type: "Pet Hospital",
    categoryLabel: "Clinic",
    contactPerson: "Dr. Anirudh K.",
    phone: "+91 80 2553 0153",
    email: "cartman.trust@gmail.com",
    address: "80 Feet Road, 6th Block, Koramangala, Bangalore",
    operatingHours: "8:30 AM - 8:00 PM (Daily)",
    latitude: 12.9341,
    longitude: 77.6192,
    bountyPoints: 20,
    progressPercent: 65,
    facilities: [
      "Subsidized Community Care",
      "Inpatient Stray Treatment",
      "Vaccination Drives",
      "ABC Animal Birth Control"
    ],
    description: "Community animal hospital focusing on subsidized clinical care, routine vaccinations, birth control surgeries, and street animal first aid.",
    verified: true
  },

  // --- VETERINARY PHARMACIES (SCREENSHOT MATCHES) ---
  {
    id: "ORG-BLR-004",
    name: "VETONEX",
    type: "Pharmacy",
    categoryLabel: "Pharmacy",
    contactPerson: "K. Mohan (Chief Pharmacist)",
    phone: "+91 98450 67890",
    email: "care@vetonex.in",
    address: "80 Feet Road, HAL 2nd Stage, Indiranagar, Bangalore",
    operatingHours: "9:00 AM - 10:30 PM",
    latitude: 12.9721,
    longitude: 77.6455,
    bountyPoints: 25,
    progressPercent: 25,
    facilities: [
      "Critical Care Injections",
      "Anti-Rabies & DHPPi Vaccines",
      "Saline & IV Fluids",
      "Surgical Sutures & Dressing",
      "Veterinary Prescription Medicines"
    ],
    description: "Specialized veterinary pharmacy supplying emergency emergency pet medications, post-op dressings, surgical instruments, and vaccines.",
    verified: true
  },
  {
    id: "ORG-BLR-005",
    name: "Sharavet pharma Pvt Ltd",
    type: "Pharmacy",
    categoryLabel: "Pharmacy",
    contactPerson: "S. Venkatesh",
    phone: "+91 80 2839 4455",
    email: "info@sharavet.com",
    address: "Peenya 1st Stage, Industrial Area, Bangalore",
    operatingHours: "9:30 AM - 7:00 PM",
    latitude: 13.0284,
    longitude: 77.5192,
    bountyPoints: 25,
    progressPercent: 25,
    facilities: [
      "Wholesale Animal Antibiotics",
      "Livestock Feed Supplements",
      "Anti-Rabies Vaccines Bulk Supply",
      "Shelter Supply Partnerships"
    ],
    description: "Major veterinary pharmaceutical manufacturer and distributor supplying animal welfare organizations, goshshala shelters, and veterinary clinics.",
    verified: true
  },

  // --- ANIMAL WELFARE TRUSTS & SHELTERS (SCREENSHOT MATCHES) ---
  {
    id: "ORG-BLR-006",
    name: "Friend For Animal Trust",
    type: "Animal Trust",
    categoryLabel: "Shelter",
    contactPerson: "Rajeshwari Singh",
    phone: "+91 99860 33441",
    email: "friendsforanimals@gmail.com",
    address: "Hennur Bagalur Main Road, Near Kothanur, Bangalore",
    operatingHours: "24 Hours Volunteer Support",
    latitude: 13.0562,
    longitude: 77.6521,
    bountyPoints: 15,
    progressPercent: 40,
    facilities: [
      "Permanent Sanctuary for Paralyzed Animals",
      "Free Stray Animal Rescue",
      "Daily Feeding Drives",
      "Cruelty Intervention"
    ],
    description: "Compassionate welfare trust providing shelter, therapy wheelchairs, and loving lifelong care for disabled, blind, and paralyzed street animals.",
    verified: true
  },
  {
    id: "ORG-BLR-007",
    name: "Asra Animal welfare organisation",
    type: "Animal Trust",
    categoryLabel: "Shelter",
    contactPerson: "Naveen Hegde",
    phone: "+91 97420 55662",
    email: "rescue@asraanimals.org",
    address: "Near Huskur Gate, Electronic City Phase 2, Bangalore",
    operatingHours: "8:00 AM - 9:00 PM",
    latitude: 12.8423,
    longitude: 77.6654,
    bountyPoints: 15,
    progressPercent: 40,
    facilities: [
      "Puppy & Kitten Foster Home",
      "On-Spot Stray Dressing",
      "Community Outreach & Education",
      "Anti-Rabies Mass Vaccination"
    ],
    description: "Grassroots animal welfare trust working across South Bangalore to rescue injured puppies, rehabilitate abandoned pets, and provide emergency street treatment.",
    verified: true
  },
  {
    id: "ORG-BLR-008",
    name: "Sarvoham Animal Foundation",
    type: "Animal Trust",
    categoryLabel: "Shelter",
    contactPerson: "Haris Ali",
    phone: "+91 97410 88995",
    email: "contact@sarvoham.org",
    address: "Bannerghatta Main Road, Gottigere, Bangalore",
    operatingHours: "24x7 Ambulance & Hospital",
    latitude: 12.8615,
    longitude: 77.5852,
    bountyPoints: 20,
    progressPercent: 55,
    facilities: [
      "Zero Euthanasia Policy",
      "24x7 Stray Animal Ambulance",
      "Trauma Surgery Theater",
      "Senior Dog Retirement Sanctuary"
    ],
    description: "Registered non-profit animal trust running a state-of-the-art rescue hospital and lifelong haven for critically injured, abandoned, and elderly animals.",
    verified: true
  },

  // --- RESCUE CENTERS (GOVERNMENT & PRIVATE) (SCREENSHOT MATCHES) ---
  {
    id: "ORG-BLR-009",
    name: "Charlie's Animal Rescue Centre (CARE)",
    type: "Rescue Center",
    categoryLabel: "Shelter",
    contactPerson: "Sudha Narayanan",
    phone: "+91 94839 17049",
    email: "info@careblr.org",
    address: "Survey No. 124, Mittaganahalli, Kogilu, Yelahanka, Bangalore",
    operatingHours: "24x7 Emergency Trauma Dispatch",
    latitude: 13.1118,
    longitude: 77.6180,
    bountyPoints: 15,
    progressPercent: 40,
    facilities: [
      "24x7 Street Animal Ambulance",
      "Canine & Feline Intensive Care Unit",
      "Hydrotherapy & Physiotherapy",
      "Adoption & Humane Education"
    ],
    description: "One of Bangalore's most respected emergency animal rescue centers, equipped with mobile ambulances, specialized canine/feline trauma wards, and medical rehabilitation.",
    verified: true
  },
  {
    id: "ORG-BLR-010",
    name: "Mohammed asif wildlife rescuer",
    type: "Rescue Center",
    categoryLabel: "Shelter",
    contactPerson: "Mohammed Asif",
    phone: "+91 98800 77881",
    email: "asif.wildliferescue@gmail.com",
    address: "Dinnur Main Road, RT Nagar, Bangalore",
    operatingHours: "24x7 Rapid Callout",
    latitude: 12.9985,
    longitude: 77.5924,
    bountyPoints: 15,
    progressPercent: 40,
    facilities: [
      "24x7 Snake Rescue & Relocation",
      "Injured Bird & Kite Treatment",
      "Manja Nylon Line Rescue",
      "Urban Wildlife Emergency Dispatch"
    ],
    description: "Govt-recognized wildlife rescue unit specializing in non-lethal snake rescue, bird kite manja removal, and humane wild animal relocation.",
    verified: true
  },
  {
    id: "ORG-BLR-011",
    name: "Wildlife Rescue",
    type: "Rescue Center",
    categoryLabel: "Shelter",
    contactPerson: "S. Murthy (Director)",
    phone: "+91 80 2294 7300",
    email: "rescue@wildlifeblr.gov.in",
    address: "Bannerghatta Biological Park Environs, Bangalore",
    operatingHours: "24 Hours Emergency Intake",
    latitude: 12.8012,
    longitude: 77.5776,
    bountyPoints: 15,
    progressPercent: 40,
    facilities: [
      "Forest Dept Coordinated Rescue",
      "Large Raptor Flight Aviary",
      "Primate & Sloth Bear Care",
      "Wild Animal Post-Mortem & Forensic"
    ],
    description: "Official wildlife transit and treatment facility caring for injured raptors, primates, and rescued wild fauna prior to safe jungle release.",
    verified: true
  },
  {
    id: "ORG-BLR-012",
    name: "CUPA Trauma & Rescue Centre",
    type: "Rescue Center",
    categoryLabel: "Shelter",
    contactPerson: "Dr. Shanthala",
    phone: "+91 80 2294 7307",
    email: "cupablr@gmail.com",
    address: "KVAFSU Campus, Bellary Road, Hebbal, Bangalore",
    operatingHours: "24x7 Emergency Line: 080 2294 7307",
    latitude: 13.0321,
    longitude: 77.5912,
    bountyPoints: 20,
    progressPercent: 75,
    facilities: [
      "24x7 Trauma Rescue Team",
      "Animal Birth Control (ABC)",
      "Spinal Injury Cart Fitting",
      "Cruelty Legal Cell"
    ],
    description: "Compassion Unlimited Plus Action (CUPA) trauma unit specializing in critical road accident rescues, large animal first aid, and stray animal welfare.",
    verified: true
  },

  // --- GOVERNMENT VETERINARY HOSPITALS ---
  {
    id: "ORG-BLR-013",
    name: "Government Veterinary Hospital (Queen's Road)",
    type: "Government Veterinary Hospital",
    categoryLabel: "Govt Hospital",
    contactPerson: "Dr. B. Manjunath (Chief Veterinary Officer)",
    phone: "+91 80 2286 1122",
    email: "gvh.queensroad@karnataka.gov.in",
    address: "Queen's Road, Near Shivaji Nagar Bus Station, Bangalore",
    operatingHours: "24x7 Emergency & Government Outpatient",
    latitude: 12.9832,
    longitude: 77.5975,
    bountyPoints: 30,
    progressPercent: 80,
    facilities: [
      "Government Subsidized Treatments",
      "24x7 Emergency Inpatient",
      "General Surgery Operation Theatre",
      "Free Anti-Rabies Vaccinations",
      "State Diagnostic Pathology Lab"
    ],
    description: "Premier government veterinary hospital under Dept. of Animal Husbandry, Karnataka. Provides highly subsidized medical treatments, surgeries, and 24x7 emergency admissions.",
    verified: true
  },
  {
    id: "ORG-BLR-014",
    name: "Veterinary College Hospital (KVAFSU Hebbal)",
    type: "Government Veterinary Hospital",
    categoryLabel: "Govt Hospital",
    contactPerson: "Dr. Chandrashekar Murthy (Dean)",
    phone: "+91 80 2341 1483",
    email: "deanvet@kvafsu.edu.in",
    address: "Bellary Road, KVAFSU Campus, Hebbal, Bangalore",
    operatingHours: "24x7 Apex Referral Care",
    latitude: 13.0335,
    longitude: 77.5891,
    bountyPoints: 30,
    progressPercent: 85,
    facilities: [
      "State Apex Referral Hospital",
      "Orthopedic & Neurological Surgery",
      "Digital Radiography & Sonography",
      "Avian & Exotic Animal Wing",
      "Large Animal & Cattle Inpatient"
    ],
    description: "State apex veterinary teaching hospital affiliated with Karnataka Veterinary, Animal and Fisheries Sciences University. Handles the most complex trauma and surgical referral cases.",
    verified: true
  },
  {
    id: "ORG-BLR-015",
    name: "Government Veterinary Dispensary (Malleswaram)",
    type: "Government Veterinary Hospital",
    categoryLabel: "Govt Hospital",
    contactPerson: "Dr. Geetha S.",
    phone: "+91 80 2334 1928",
    email: "gvd.malleswaram@karnataka.gov.in",
    address: "8th Cross, Margosa Road, Malleswaram, Bangalore",
    operatingHours: "8:00 AM - 1:00 PM & 2:00 PM - 5:00 PM",
    latitude: 13.0031,
    longitude: 77.5712,
    bountyPoints: 20,
    progressPercent: 60,
    facilities: [
      "Free Outpatient Consultations",
      "Govt Deworming & Vaccines",
      "First Aid for Street Dogs & Cattle",
      "Government Health Certification"
    ],
    description: "Public government veterinary clinic serving West Bangalore with free or low-cost daily outpatient care, vaccines, and treatment for street animals.",
    verified: true
  }
];

export function initializeOrganizationsStorage() {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS);
    let orgs = existing ? JSON.parse(existing) : [];
    
    let modified = false;
    INITIAL_BANGALORE_ORGANIZATIONS.forEach(item => {
      const idx = orgs.findIndex(o => o.id === item.id || o.name === item.name);
      if (idx === -1) {
        orgs.push(item);
        modified = true;
      } else {
        orgs[idx] = {
          ...item,
          ...orgs[idx],
          categoryLabel: item.categoryLabel,
          type: item.type,
          phone: item.phone,
          address: item.address,
          latitude: item.latitude,
          longitude: item.longitude,
          bountyPoints: item.bountyPoints,
          progressPercent: item.progressPercent,
          facilities: item.facilities
        };
        modified = true;
      }
    });

    if (modified || !existing) {
      localStorage.setItem(STORAGE_KEYS.ORGANIZATIONS, JSON.stringify(orgs));
      notifyLocalChange();
    }
  } catch (e) {
    console.warn("Could not seed initial organizations:", e);
  }
}

// Auto-seed organizations on load
initializeOrganizationsStorage();

export function subscribeToOrganizations(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "organizations"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreOrgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (firestoreOrgs.length > 0) {
          callback(firestoreOrgs);
        } else {
          const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS) || "[]");
          callback(local);
        }
      }, (err) => {
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS) || "[]");
        callback(local);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Firestore org sub error:", err);
    }
  }

  const handleUpdate = () => {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS) || "[]");
    callback(local);
  };

  handleUpdate();
  window.addEventListener(EVENT_DB_UPDATE, handleUpdate);
  window.addEventListener('storage', handleUpdate);

  return () => {
    window.removeEventListener(EVENT_DB_UPDATE, handleUpdate);
    window.removeEventListener('storage', handleUpdate);
  };
}

export async function addOrganization(orgData) {
  const newOrg = {
    id: `ORG-${Math.floor(100 + Math.random() * 900)}`,
    name: orgData.name,
    type: orgData.type || "Pet Hospital",
    categoryLabel: orgData.categoryLabel || (orgData.type === 'Pharmacy' ? 'Pharmacy' : orgData.type === 'Government Veterinary Hospital' ? 'Govt Hospital' : orgData.type === 'Pet Hospital' ? 'Clinic' : 'Shelter'),
    contactPerson: orgData.contactPerson || "Administrator",
    phone: orgData.phone,
    email: orgData.email || "",
    address: orgData.address,
    operatingHours: orgData.operatingHours || "24x7 Emergency Available",
    latitude: orgData.latitude || null,
    longitude: orgData.longitude || null,
    bountyPoints: orgData.bountyPoints || 25,
    progressPercent: orgData.progressPercent || 30,
    facilities: orgData.facilities || ["24x7 Emergency Response", "Veterinary Care"],
    description: orgData.description || "Registered animal care and medical organization.",
    verified: true
  };

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "organizations"), newOrg);
    } catch (err) {
      console.warn("Firestore add org error:", err);
    }
  }

  const orgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS) || "[]");
  orgs.push(newOrg);
  localStorage.setItem(STORAGE_KEYS.ORGANIZATIONS, JSON.stringify(orgs));
  notifyLocalChange();

  return newOrg;
}
