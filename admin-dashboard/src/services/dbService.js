import { db, isFirebaseConfigured } from '../config/firebase';
import { 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp,
  getDoc
} from 'firebase/firestore';

const STORAGE_KEYS = {
  CASES: 'anicare_cases_db_real_v2',
  RESCUERS: 'anicare_rescuers_db_real_v2',
  ORGANIZATIONS: 'anicare_orgs_db_real_v2'
};

const EVENT_DB_UPDATE = 'anicare_db_changed';

function notifyLocalChange() {
  window.dispatchEvent(new CustomEvent(EVENT_DB_UPDATE));
}

/**
 * Calculates Haversine distance in kilometers
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// ==========================================
// 1. SUBSCRIBE TO EMERGENCY CASES (REAL DATA)
// ==========================================

export function subscribeToCases(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "cases"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreCases = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreCases);
      }, (err) => {
        console.warn("Firestore snapshot error, reading local fallback:", err);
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

// Update Case Status Workflow
export async function updateCaseStatus(caseId, nextStatus, noteText = "") {
  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const caseIndex = existingCases.findIndex(c => c.id === caseId || c.trackingCode === caseId);

  const now = new Date().toISOString();
  const statusNoteMap = {
    "Report Submitted": "Incident logged into dispatch queue.",
    "Responder Notified": "Rescuers broadcast alerted.",
    "Case Accepted": "Rescuer unit assigned and deployed.",
    "Rescue in Progress": "Rescue team dispatched and en route to GPS coordinates.",
    "Veterinary/Rescue Assistance": "Animal safely secured and undergoing medical/shelter care.",
    "Case Resolved": "Case administratively resolved by control center officer."
  };

  let updatedCase = null;

  if (caseIndex !== -1) {
    const targetCase = existingCases[caseIndex];
    updatedCase = {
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
  }

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "cases", caseId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const currentData = snap.data();
        const newTimeline = [
          ...(currentData.timeline || []),
          {
            status: nextStatus,
            timestamp: now,
            note: noteText || statusNoteMap[nextStatus] || `Status updated to ${nextStatus}`
          }
        ];
        await updateDoc(docRef, {
          status: nextStatus,
          updatedAt: now,
          timeline: newTimeline
        });
      }
    } catch (err) {
      console.warn("Firestore update status error:", err);
    }
  }

  return updatedCase;
}

// Assign Rescuer to Case
export async function assignRescuerToCase(caseId, rescuer) {
  const now = new Date().toISOString();
  const note = `Assigned to rescuer: ${rescuer.name}${rescuer.organization ? ` (${rescuer.organization})` : ''}`;

  const existingCases = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASES) || "[]");
  const caseIndex = existingCases.findIndex(c => c.id === caseId || c.trackingCode === caseId);

  if (caseIndex !== -1) {
    const targetCase = existingCases[caseIndex];
    const updatedCase = {
      ...targetCase,
      status: "Case Accepted",
      assignedRescuerId: rescuer.id,
      assignedRescuerName: rescuer.name + (rescuer.organization ? ` (${rescuer.organization})` : ''),
      assignedRescuerPhone: rescuer.phone || "",
      updatedAt: now,
      timeline: [
        ...(targetCase.timeline || []),
        {
          status: "Case Accepted",
          timestamp: now,
          note: note
        }
      ]
    };
    existingCases[caseIndex] = updatedCase;
    localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(existingCases));
    notifyLocalChange();
  }

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, "cases", caseId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const currentData = snap.data();
        await updateDoc(docRef, {
          status: "Case Accepted",
          assignedRescuerId: rescuer.id,
          assignedRescuerName: rescuer.name + (rescuer.organization ? ` (${rescuer.organization})` : ''),
          assignedRescuerPhone: rescuer.phone || "",
          updatedAt: now,
          timeline: [
            ...(currentData.timeline || []),
            {
              status: "Case Accepted",
              timestamp: now,
              note: note
            }
          ]
        });
      }
    } catch (err) {
      console.warn("Firestore assign rescuer error:", err);
    }
  }
}

// ==========================================
// 2. SUBSCRIBE TO RESCUERS (REAL DATA ONLY)
// ==========================================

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
  if (idx !== -1) {
    rescuers[idx].status = newStatus;
    localStorage.setItem(STORAGE_KEYS.RESCUERS, JSON.stringify(rescuers));
    notifyLocalChange();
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

export async function registerRescuer(formData) {
  const newRescuer = {
    id: `RESCUER-${Math.floor(100 + Math.random() * 900)}`,
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    organization: formData.organization || "Independent Authorized Volunteer",
    role: "Registered Rescuer",
    status: "Approved", // Admin created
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

// ==========================================
// 3. SUBSCRIBE TO ORGANIZATIONS (REAL DATA ONLY)
// ==========================================

export function subscribeToOrganizations(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "organizations"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreOrgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreOrgs);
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
    type: orgData.type || "Animal NGO",
    contactPerson: orgData.contactPerson,
    phone: orgData.phone,
    email: orgData.email || "",
    address: orgData.address,
    facilities: orgData.facilities || ["24x7 Emergency Response"],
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
