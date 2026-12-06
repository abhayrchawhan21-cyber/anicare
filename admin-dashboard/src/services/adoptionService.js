import { db, isFirebaseConfigured } from '../config/firebase';
import { 
  collection, 
  doc, 
  updateDoc, 
  deleteDoc,
  onSnapshot, 
  query, 
  orderBy 
} from 'firebase/firestore';

const STORAGE_KEYS = {
  LISTINGS: 'anicare_adoption_listings_real_v1',
  ENQUIRIES: 'anicare_adoption_enquiries_real_v1',
  HISTORY: 'anicare_adoption_history_real_v1'
};

const EVENT_ADOPTION_UPDATE = 'anicare_adoption_db_changed';

function notifyAdoptionChange() {
  window.dispatchEvent(new CustomEvent(EVENT_ADOPTION_UPDATE));
}

export function subscribeToAdoptionListings(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'adoption_listings'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const firestoreListings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreListings);
      }, (err) => {
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
        callback(local);
      });
    } catch (err) {
      console.warn("Firestore error:", err);
    }
  }

  const handleStorageChange = () => {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
    callback(local);
  };

  handleStorageChange();
  window.addEventListener(EVENT_ADOPTION_UPDATE, handleStorageChange);
  window.addEventListener('storage', handleStorageChange);
  return () => {
    window.removeEventListener(EVENT_ADOPTION_UPDATE, handleStorageChange);
    window.removeEventListener('storage', handleStorageChange);
  };
}

export function subscribeToAdoptionEnquiries(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'adoption_enquiries'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const firestoreEnquiries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreEnquiries);
      }, (err) => {
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENQUIRIES) || '[]');
        callback(local);
      });
    } catch (err) {
      console.warn("Firestore error:", err);
    }
  }

  const handleStorageChange = () => {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENQUIRIES) || '[]');
    callback(local);
  };

  handleStorageChange();
  window.addEventListener(EVENT_ADOPTION_UPDATE, handleStorageChange);
  window.addEventListener('storage', handleStorageChange);
  return () => {
    window.removeEventListener(EVENT_ADOPTION_UPDATE, handleStorageChange);
    window.removeEventListener('storage', handleStorageChange);
  };
}

export function subscribeToAdoptionHistory(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'adoption_history'), orderBy('updatedAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const firestoreHistory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreHistory);
      }, (err) => {
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
        callback(local);
      });
    } catch (err) {
      console.warn("Firestore error:", err);
    }
  }

  const handleStorageChange = () => {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
    callback(local);
  };

  handleStorageChange();
  window.addEventListener(EVENT_ADOPTION_UPDATE, handleStorageChange);
  window.addEventListener('storage', handleStorageChange);
  return () => {
    window.removeEventListener(EVENT_ADOPTION_UPDATE, handleStorageChange);
    window.removeEventListener('storage', handleStorageChange);
  };
}

export async function approveAdoptionListing(listingId, adminUser) {
  await updateAdoptionListing(listingId, {
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    statusNote: 'Approved by administrator'
  }, adminUser?.displayName || 'Admin');
}

export async function rejectAdoptionListing(listingId, reason, adminUser) {
  await updateAdoptionListing(listingId, {
    approvalStatus: 'Rejected',
    adoptionStatus: 'Rejected',
    rejectionReason: reason || 'Listing rejected',
    statusNote: `Rejected: ${reason}`
  }, adminUser?.displayName || 'Admin');
}

export async function markAsAdopted(listingId, updatedBy = 'Admin') {
  await updateAdoptionListing(listingId, {
    adoptionStatus: 'Adopted',
    statusNote: 'Animal placed in forever home'
  }, updatedBy);
}

export async function deleteAdoptionListing(listingId) {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const filtered = existing.filter(l => l.id !== listingId && l.listingId !== listingId);
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(filtered));
  notifyAdoptionChange();

  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'adoption_listings', listingId));
    } catch (err) {
      console.warn("Firestore delete listing error:", err);
    }
  }
}

export async function updateAdoptionListing(listingId, updates, updatedBy = 'Admin') {
  const now = new Date().toISOString();
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const idx = existing.findIndex(l => l.id === listingId || l.listingId === listingId);

  if (idx !== -1) {
    existing[idx] = { ...existing[idx], ...updates, updatedAt: now };
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(existing));
    notifyAdoptionChange();
  }

  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'adoption_listings', listingId), {
        ...updates,
        updatedAt: now
      });
    } catch (err) {
      console.warn("Firestore update listing error:", err);
    }
  }
}

export async function updateEnquiryStatus(enquiryId, nextStatus, updatedBy = 'Admin') {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENQUIRIES) || '[]');
  const idx = existing.findIndex(e => e.id === enquiryId || e.enquiryId === enquiryId);
  const now = new Date().toISOString();

  if (idx !== -1) {
    existing[idx].enquiryStatus = nextStatus;
    existing[idx].updatedAt = now;
    localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(existing));
    notifyAdoptionChange();
  }

  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'adoption_enquiries', enquiryId), {
        enquiryStatus: nextStatus,
        updatedAt: now
      });
    } catch (err) {
      console.warn("Firestore update enquiry error:", err);
    }
  }
}

export function calculateAdoptionStats(listings = [], enquiries = []) {
  const totalAvailable = listings.filter(
    l => l.approvalStatus === 'Approved' && 
         (l.adoptionStatus === 'Available' || l.adoptionStatus === 'Adoption Enquiry Received')
  ).length;

  const pendingApproval = listings.filter(
    l => l.approvalStatus === 'Pending Approval'
  ).length;

  const totalAdopted = listings.filter(
    l => l.adoptionStatus === 'Adopted'
  ).length;

  const totalEnquiries = enquiries.length;

  const categoryBreakdown = { Dog: 0, Cat: 0, Cow: 0, Bird: 0, Other: 0 };
  listings.forEach((item) => {
    const cat = item.animalCategory || 'Other';
    if (categoryBreakdown[cat] !== undefined) categoryBreakdown[cat]++;
    else categoryBreakdown.Other++;
  });

  return { totalAvailable, pendingApproval, totalAdopted, totalEnquiries, categoryBreakdown };
}
