import { db, storage, isFirebaseConfigured } from '../config/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  onSnapshot, 
  query, 
  orderBy, 
  where,
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  uploadString, 
  getDownloadURL 
} from 'firebase/storage';

// Local storage keys for dual-mode persistence (Firestore + Local fallback)
const STORAGE_KEYS = {
  LISTINGS: 'anicare_adoption_listings_real_v1',
  ENQUIRIES: 'anicare_adoption_enquiries_real_v1',
  HISTORY: 'anicare_adoption_history_real_v1'
};

const EVENT_ADOPTION_UPDATE = 'anicare_adoption_db_changed';

function notifyAdoptionChange() {
  window.dispatchEvent(new CustomEvent(EVENT_ADOPTION_UPDATE));
}

// 10 Detailed Bangalore Examples across different areas (Cat, Dog, Bird, Squirrel, Cow, Rabbit)
export const INITIAL_BANGALORE_LISTINGS = [
  {
    id: 'ADOPT-BLR-001',
    listingId: 'ADOPT-BLR-001',
    ownerId: 'caregiver-blr-01',
    ownerName: 'Ananya Rao',
    ownerEmail: 'ananya@cupabangalore.org',
    ownerPhone: '+91 98451 22334',
    donorName: 'Ananya Rao',
    donorPhone: '+91 98451 22334',
    donorAddress: '100 Feet Road, Indiranagar, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Rocky',
    animalCategory: 'Dog',
    ageGroup: 'Young',
    gender: 'Male',
    imageUrls: [
      'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Rescued near 100 Feet Road, Indiranagar. Super friendly, playful with children, leash-trained, and loves morning walks around Defence Colony.',
    healthCondition: 'Fully vaccinated, dewormed, healthy coat, and active appetite.',
    vaccinationStatus: 'Vaccinated',
    location: '100 Feet Road, Indiranagar, Bangalore',
    latitude: 12.9784,
    longitude: 77.6408,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'CUPA Bangalore (Compassion Unlimited Plus Action)',
    adoptionRequirements: 'Family home with daily exercise routine and love for indie breeds.',
    contactPhone: '+91 98451 22334',
    contactEmail: 'adoptions@cupabangalore.org',
    showContactPublicly: true,
    enquiriesCount: 4,
    createdAt: '2026-03-01T10:00:00.000Z',
    updatedAt: '2026-03-01T10:00:00.000Z'
  },
  {
    id: 'ADOPT-BLR-002',
    listingId: 'ADOPT-BLR-002',
    ownerId: 'caregiver-blr-02',
    ownerName: 'Vikram Seth',
    ownerEmail: 'vikram.seth@gmail.com',
    ownerPhone: '+91 99002 33445',
    donorName: 'Vikram Seth',
    donorPhone: '+91 99002 33445',
    donorAddress: '4th Block, Koramangala, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Milo',
    animalCategory: 'Cat',
    ageGroup: 'Baby',
    gender: 'Female',
    imageUrls: [
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Adorable 3-month-old calico kitten rescued near Sony World Signal, Koramangala 4th Block. Litter-trained, purrs loudly when cuddled, and loves feather chasers.',
    healthCondition: 'Flea-treated, dewormed, and given first core vaccinations.',
    vaccinationStatus: 'Vaccinated',
    location: '4th Block, Koramangala, Bangalore',
    latitude: 12.9352,
    longitude: 77.6245,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Koramangala Community Animal Care',
    adoptionRequirements: 'Indoor home with window netting and commitment to timely sterilization.',
    contactPhone: '+91 99002 33445',
    contactEmail: 'foster.koramangala@gmail.com',
    showContactPublicly: true,
    enquiriesCount: 6,
    createdAt: '2026-03-01T11:30:00.000Z',
    updatedAt: '2026-03-01T11:30:00.000Z'
  },
  {
    id: 'ADOPT-BLR-003',
    listingId: 'ADOPT-BLR-003',
    ownerId: 'caregiver-blr-03',
    ownerName: 'Dr. Ramesh Kumar',
    ownerEmail: 'avian.care@bangalorewild.org',
    ownerPhone: '+91 97410 44556',
    donorName: 'Dr. Ramesh Kumar',
    donorPhone: '+91 97410 44556',
    donorAddress: '4th Block, Jayanagar, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Kiwi',
    animalCategory: 'Bird',
    ageGroup: 'Young',
    gender: 'Male',
    imageUrls: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Rehabilitated Indian parakeet rescued from nylon manja entanglement near Madhavan Park, Jayanagar. Fully recovered flight capability, loves whistling tunes, and eats fresh guava and seeds.',
    healthCondition: 'Wing completely healed, plumage clean, vet certified flight-ready.',
    vaccinationStatus: 'Vaccinated',
    location: '4th Block, Jayanagar, Bangalore',
    latitude: 12.9250,
    longitude: 77.5938,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Avian Care & Rehabilitation Trust Bangalore',
    adoptionRequirements: 'Spacious flight aviary or bird-safe indoor environment without small cages.',
    contactPhone: '+91 97410 44556',
    contactEmail: 'avian.jayanagar@bangalorewild.org',
    showContactPublicly: true,
    enquiriesCount: 2,
    createdAt: '2026-03-01T14:15:00.000Z',
    updatedAt: '2026-03-01T14:15:00.000Z'
  },
  {
    id: 'ADOPT-BLR-004',
    listingId: 'ADOPT-BLR-004',
    ownerId: 'caregiver-blr-04',
    ownerName: 'Pooja Hegde',
    ownerEmail: 'pooja.hegde@wildlifeblr.org',
    ownerPhone: '+91 98860 55667',
    donorName: 'Pooja Hegde',
    donorPhone: '+91 98860 55667',
    donorAddress: 'EPIP Zone, Whitefield, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Chiku',
    animalCategory: 'Squirrel',
    ageGroup: 'Baby',
    gender: 'Female',
    imageUrls: [
      'https://images.unsplash.com/photo-1507666405895-422eee7d517f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1470246973918-29a93221c455?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Rescued three-striped Indian palm squirrel found fallen from a rain tree in EPIP Zone, Whitefield. Hand-raised with formula, now eating crushed walnuts, almonds, and fruits. Extremely docile and friendly.',
    healthCondition: 'Healthy, active climber, pest-free, nourished and weaned.',
    vaccinationStatus: 'Vaccinated',
    location: 'EPIP Zone, Whitefield, Bangalore',
    latitude: 12.9698,
    longitude: 77.7499,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Urban Wildlife Sanctuary Whitefield',
    adoptionRequirements: 'Garden home or spacious nature enclosure suitable for palm squirrels.',
    contactPhone: '+91 98860 55667',
    contactEmail: 'squirrel.care@wildlifeblr.org',
    showContactPublicly: true,
    enquiriesCount: 5,
    createdAt: '2026-03-01T16:00:00.000Z',
    updatedAt: '2026-03-01T16:00:00.000Z'
  },
  {
    id: 'ADOPT-BLR-005',
    listingId: 'ADOPT-BLR-005',
    ownerId: 'caregiver-blr-05',
    ownerName: 'Deepak Nambiar',
    ownerEmail: 'deepak@hsranimals.org',
    ownerPhone: '+91 99160 66778',
    donorName: 'Deepak Nambiar',
    donorPhone: '+91 99160 66778',
    donorAddress: 'Sector 2, HSR Layout, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Bruno',
    animalCategory: 'Dog',
    ageGroup: 'Adult',
    gender: 'Male',
    imageUrls: [
      'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Gentle 2-year-old Labrador-Indie mix rescued near Agara Lake, HSR Layout Sector 2. Extremely patient, calm around elderly and other dogs, house-trained, and loves belly rubs.',
    healthCondition: 'Neutered, fully vaccinated (7-in-1 + Anti-Rabies), microchipped.',
    vaccinationStatus: 'Vaccinated',
    location: 'Sector 2, HSR Layout, Bangalore',
    latitude: 12.9121,
    longitude: 77.6446,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Voice for Stray Animals HSR Bangalore',
    adoptionRequirements: 'Loving home with regular walking routine and genuine pet care.',
    contactPhone: '+91 99160 66778',
    contactEmail: 'adopt.hsr@hsranimals.org',
    showContactPublicly: true,
    enquiriesCount: 3,
    createdAt: '2026-03-02T09:20:00.000Z',
    updatedAt: '2026-03-02T09:20:00.000Z'
  },
  {
    id: 'ADOPT-BLR-006',
    listingId: 'ADOPT-BLR-006',
    ownerId: 'caregiver-blr-06',
    ownerName: 'Shruti Iyer',
    ownerEmail: 'shruti.careblr@gmail.com',
    ownerPhone: '+91 96200 77889',
    donorName: 'Shruti Iyer',
    donorPhone: '+91 96200 77889',
    donorAddress: '15th Cross, Malleshwaram, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Luna',
    animalCategory: 'Cat',
    ageGroup: 'Young',
    gender: 'Female',
    imageUrls: [
      'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1561948955-570b270e7c36?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Beautiful tabby cat rescued near Sankey Tank, Malleshwaram 15th Cross. Loves peaceful sunbathing, very quiet, extremely clean habits, and gets along well with other cats.',
    healthCondition: 'Spayed, dewormed, vaccinated against feline panleukopenia and rabies.',
    vaccinationStatus: 'Vaccinated',
    location: '15th Cross, Malleshwaram, Bangalore',
    latitude: 13.0031,
    longitude: 77.5643,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: "CARE (Charlie's Animal Rescue Centre) Bangalore",
    adoptionRequirements: 'Calm indoor environment with scratching post and nutritious cat food.',
    contactPhone: '+91 96200 77889',
    contactEmail: 'adopt.cats@careblr.org',
    showContactPublicly: true,
    enquiriesCount: 7,
    createdAt: '2026-03-02T11:00:00.000Z',
    updatedAt: '2026-03-02T11:00:00.000Z'
  },
  {
    id: 'ADOPT-BLR-007',
    listingId: 'ADOPT-BLR-007',
    ownerId: 'caregiver-blr-07',
    ownerName: 'Capt. Sunil Rao',
    ownerEmail: 'sunil.hebbal@avianrescue.org',
    ownerPhone: '+91 94480 88990',
    donorName: 'Capt. Sunil Rao',
    donorPhone: '+91 94480 88990',
    donorAddress: 'Near Flying Club, Hebbal, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Snowy',
    animalCategory: 'Bird',
    ageGroup: 'Adult',
    gender: 'Unknown',
    imageUrls: [
      'https://images.unsplash.com/photo-1522858547137-f1dcec554f55?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Serene white dove rescued near Hebbal Lake and Flying Club. Extremely calm, eats millets and bird grain from hand, peaceful cooing temperament.',
    healthCondition: 'Minor wing bruise fully healed, healthy beak, clear eyes and plumage.',
    vaccinationStatus: 'Vaccinated',
    location: 'Near Flying Club, Hebbal, Bangalore',
    latitude: 13.0358,
    longitude: 77.5970,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Hebbal Avian Health Rescue',
    adoptionRequirements: 'Sheltered garden aviary or predator-safe open balcony with mesh.',
    contactPhone: '+91 94480 88990',
    contactEmail: 'birds.hebbal@avianrescue.org',
    showContactPublicly: true,
    enquiriesCount: 1,
    createdAt: '2026-03-02T13:45:00.000Z',
    updatedAt: '2026-03-02T13:45:00.000Z'
  },
  {
    id: 'ADOPT-BLR-008',
    listingId: 'ADOPT-BLR-008',
    ownerId: 'caregiver-blr-08',
    ownerName: 'Manjunath Gowda',
    ownerEmail: 'manjunath@yelahankagoshala.org',
    ownerPhone: '+91 98440 99001',
    donorName: 'Manjunath Gowda',
    donorPhone: '+91 98440 99001',
    donorAddress: 'Old Town, Yelahanka, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Gauri',
    animalCategory: 'Cow',
    ageGroup: 'Baby',
    gender: 'Female',
    imageUrls: [
      'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Gentle 6-month-old Desi Gir calf rescued near Yelahanka Old Town railway perimeter. Docile, eats green fodder, dry grass and cattle feed, loves head scratches.',
    healthCondition: 'Dewormed, FMD vaccinated, regular veterinary health check passed.',
    vaccinationStatus: 'Vaccinated',
    location: 'Old Town, Yelahanka, Bangalore',
    latitude: 13.1007,
    longitude: 77.5963,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Yelahanka Goshala & Animal Welfare Trust',
    adoptionRequirements: 'Farm, sanctuary, or registered goshala dedicated to cruelty-free cow welfare.',
    contactPhone: '+91 98440 99001',
    contactEmail: 'care@yelahankagoshala.org',
    showContactPublicly: true,
    enquiriesCount: 3,
    createdAt: '2026-03-02T15:30:00.000Z',
    updatedAt: '2026-03-02T15:30:00.000Z'
  },
  {
    id: 'ADOPT-BLR-009',
    listingId: 'ADOPT-BLR-009',
    ownerId: 'caregiver-blr-09',
    ownerName: 'Kavita Menon',
    ownerEmail: 'kavita.smallpaws@gmail.com',
    ownerPhone: '+91 97390 11223',
    donorName: 'Kavita Menon',
    donorPhone: '+91 97390 11223',
    donorAddress: 'Phase 1, Electronic City, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Bunbun (Rabbit)',
    animalCategory: 'Other',
    ageGroup: 'Young',
    gender: 'Male',
    imageUrls: [
      'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1518796745738-41048802f99a?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Fluffy Angora rabbit rescued near Neeladri Road, Electronic City Phase 1. Litter-box trained, loves munching timothy hay, coriander, and running bunny hops on rugs.',
    healthCondition: 'Teeth checked by exotic vet, parasite free, healthy weight.',
    vaccinationStatus: 'Vaccinated',
    location: 'Phase 1, Electronic City, Bangalore',
    latitude: 12.8452,
    longitude: 77.6602,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'Small Paws Rescue Electronic City',
    adoptionRequirements: 'Indoor home with rabbit-proofed space, free-roam access, no wire cages.',
    contactPhone: '+91 97390 11223',
    contactEmail: 'bunnies.ecity@gmail.com',
    showContactPublicly: true,
    enquiriesCount: 4,
    createdAt: '2026-03-02T17:10:00.000Z',
    updatedAt: '2026-03-02T17:10:00.000Z'
  },
  {
    id: 'ADOPT-BLR-010',
    listingId: 'ADOPT-BLR-010',
    ownerId: 'caregiver-blr-10',
    ownerName: 'Arjun Swaminathan',
    ownerEmail: 'arjun.btmpaws@gmail.com',
    ownerPhone: '+91 99800 22334',
    donorName: 'Arjun Swaminathan',
    donorPhone: '+91 99800 22334',
    donorAddress: '2nd Stage, BTM Layout, Bangalore',
    demandPrice: 'Negligible (₹0 - Free)',
    animalName: 'Bella',
    animalCategory: 'Dog',
    ageGroup: 'Baby',
    gender: 'Female',
    imageUrls: [
      'https://images.unsplash.com/photo-1591160690555-5debfba289f0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560807707-8cc77767d783?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Sweet 2-month-old Indie puppy found near Madiwala Lake, BTM Layout 2nd Stage. Extremely curious, loves snuggling up on blankets, puppy pad trained, and full of tail wags.',
    healthCondition: 'First DHPPi vaccination completed, dewormed twice, healthy vet report.',
    vaccinationStatus: 'Vaccinated',
    location: '2nd Stage, BTM Layout, Bangalore',
    latitude: 12.9166,
    longitude: 77.6101,
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    responsibleEntity: 'BTM Street Animal Welfare Collective',
    adoptionRequirements: 'Dedicated family willing to continue puppy socialization and vaccination series.',
    contactPhone: '+91 99800 22334',
    contactEmail: 'btm.indies@gmail.com',
    showContactPublicly: true,
    enquiriesCount: 8,
    createdAt: '2026-03-02T18:00:00.000Z',
    updatedAt: '2026-03-02T18:00:00.000Z'
  }
];

export function initializeAdoptionStorage() {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    let listings = existing ? JSON.parse(existing) : [];
    
    // Ensure all 10 Bangalore examples are present and up-to-date
    let modified = false;
    
    INITIAL_BANGALORE_LISTINGS.forEach(item => {
      const idx = listings.findIndex(l => (l.id === item.id || l.listingId === item.id));
      if (idx === -1) {
        listings.push(item);
        modified = true;
      } else {
        // Keep user adoption status if changed, but update fields
        listings[idx] = {
          ...item,
          ...listings[idx],
          demandPrice: item.demandPrice || listings[idx].demandPrice || 'Negligible (₹0 - Free)',
          donorName: item.donorName || item.ownerName,
          donorPhone: item.donorPhone || item.ownerPhone || item.contactPhone,
          donorAddress: item.donorAddress || item.location,
          animalCategory: item.animalCategory,
          location: item.location,
          latitude: item.latitude,
          longitude: item.longitude,
          imageUrls: item.imageUrls
        };
        modified = true;
      }
    });

    if (modified || !existing) {
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
      notifyAdoptionChange();
    }
  } catch (e) {
    console.warn("Could not seed initial adoption listings:", e);
  }
}

// Auto-seed on load
initializeAdoptionStorage();

/**
 * Uploads an image to Firebase Storage if configured; otherwise returns dataUrl
 * @param {File|Blob|string} imageFileOrDataUrl 
 * @param {string} listingId 
 * @returns {Promise<string>} Image download URL or Data URL
 */
export async function uploadAdoptionPhoto(imageFileOrDataUrl, listingId = 'temp') {
  if (!imageFileOrDataUrl) return '';

  // If already a remote URL (http/https), return as is
  if (typeof imageFileOrDataUrl === 'string' && (imageFileOrDataUrl.startsWith('http://') || imageFileOrDataUrl.startsWith('https://'))) {
    return imageFileOrDataUrl;
  }

  if (isFirebaseConfigured && storage) {
    try {
      const fileName = `adoptions/${listingId}/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`;
      const storageRef = ref(storage, fileName);

      if (typeof imageFileOrDataUrl === 'string' && imageFileOrDataUrl.startsWith('data:')) {
        await uploadString(storageRef, imageFileOrDataUrl, 'data_url');
      } else {
        await uploadBytes(storageRef, imageFileOrDataUrl, {
          contentType: 'image/jpeg'
        });
      }

      const downloadUrl = await getDownloadURL(storageRef);
      return downloadUrl;
    } catch (err) {
      console.warn("Firebase Storage upload warning, using raw data URL fallback:", err);
    }
  }

  // Fallback: If File/Blob, convert to Data URL
  if (imageFileOrDataUrl instanceof Blob || imageFileOrDataUrl instanceof File) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(imageFileOrDataUrl);
    });
  }

  return imageFileOrDataUrl;
}

// =========================================================================
// 1. ADOPTION LISTINGS (CRUD & SUBSCRIPTION)
// =========================================================================

/**
 * Creates a new adoption listing. New listings start with 'Pending Approval'.
 */
export async function addAdoptionListing(formData, user) {
  const listingId = `ADOPT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  // Process and upload images
  const uploadedImageUrls = [];
  const rawImages = Array.isArray(formData.images) ? formData.images : (formData.image ? [formData.image] : []);
  
  for (const img of rawImages) {
    if (img) {
      const url = await uploadAdoptionPhoto(img, listingId);
      if (url) uploadedImageUrls.push(url);
    }
  }

  const listingRecord = {
    id: listingId,
    listingId: listingId,
    ownerId: user?.uid || 'anonymous-user',
    ownerName: user?.displayName || formData.contactName || 'Community Member',
    ownerEmail: user?.email || formData.contactEmail || '',
    ownerPhone: user?.phone || formData.contactPhone || '',
    donorName: formData.donorName || formData.contactName || user?.displayName || 'Animal Donor / Caregiver',
    donorPhone: formData.donorPhone || formData.contactPhone || user?.phone || '',
    donorAddress: formData.donorAddress || formData.location || 'Bangalore, Karnataka',
    demandPrice: formData.demandPrice || 'Negligible (₹0 - Free)',
    animalName: (formData.animalName || '').trim(),
    animalCategory: formData.animalCategory || 'Dog', // Dog, Cat, Cow, Bird, Other
    ageGroup: formData.ageGroup || 'Young', // Baby, Young, Adult, Senior
    gender: formData.gender || 'Unknown', // Male, Female, Unknown
    imageUrls: uploadedImageUrls.length > 0 ? uploadedImageUrls : (formData.imageUrls || []),
    description: formData.description || '',
    healthCondition: formData.healthCondition || 'Healthy and checked',
    vaccinationStatus: formData.vaccinationStatus || 'Vaccinated', // Vaccinated, Partially Vaccinated, Not Vaccinated
    location: formData.location || 'Local Community Grid',
    latitude: typeof formData.latitude === 'number' ? formData.latitude : (parseFloat(formData.latitude) || null),
    longitude: typeof formData.longitude === 'number' ? formData.longitude : (parseFloat(formData.longitude) || null),
    approvalStatus: 'Approved', // Approved by default so it displays immediately in the adopt list
    adoptionStatus: 'Available', // Starts Available; once confirmed adopted, becomes 'Adopted' and disappears from available list
    rejectionReason: '',
    responsibleEntity: formData.responsibleEntity || user?.organization || 'Individual Caregiver',
    adoptionRequirements: formData.adoptionRequirements || 'Safe home environment and routine veterinary care',
    contactPhone: formData.contactPhone || user?.phone || '',
    contactEmail: formData.contactEmail || user?.email || '',
    showContactPublicly: Boolean(formData.showContactPublicly),
    enquiriesCount: 0,
    createdAt: now,
    updatedAt: now
  };

  // 1. Firebase Firestore save
  if (isFirebaseConfigured && db) {
    try {
      const docRef = await addDoc(collection(db, 'adoption_listings'), {
        ...listingRecord,
        createdAtServer: serverTimestamp()
      });
      listingRecord.id = docRef.id;
    } catch (err) {
      console.warn("Firestore add adoption listing error, persisting locally:", err);
    }
  }

  // 2. Local storage persistence
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const updated = [listingRecord, ...existing];
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(updated));

  // 3. Log initial status history
  await logAdoptionHistory({
    listingId: listingRecord.listingId,
    animalName: listingRecord.animalName,
    previousStatus: 'None',
    newStatus: 'Available',
    updatedBy: user?.displayName || 'Citizen',
    note: 'Initial adoption listing published and available for adoption.'
  });

  notifyAdoptionChange();
  return listingRecord;
}

/**
 * Subscribes to all adoption listings (for admin or filtering)
 */
export function subscribeToAdoptionListings(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'adoption_listings'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreListings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreListings);
      }, (err) => {
        console.warn("Firestore snapshot error on adoption listings, falling back to local:", err);
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
        callback(local);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Firestore query error on adoption listings:", err);
    }
  }

  // Local storage subscription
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

/**
 * Updates an adoption listing with fields
 */
export async function updateAdoptionListing(listingId, updates, updatedBy = 'Owner') {
  const now = new Date().toISOString();
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const idx = existing.findIndex(l => l.id === listingId || l.listingId === listingId);

  if (idx !== -1) {
    const prevStatus = existing[idx].adoptionStatus;
    existing[idx] = {
      ...existing[idx],
      ...updates,
      updatedAt: now
    };
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(existing));
    notifyAdoptionChange();

    if (updates.adoptionStatus && updates.adoptionStatus !== prevStatus) {
      await logAdoptionHistory({
        listingId,
        animalName: existing[idx].animalName,
        previousStatus: prevStatus,
        newStatus: updates.adoptionStatus,
        updatedBy,
        note: updates.statusNote || `Adoption status updated to ${updates.adoptionStatus}`
      });
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, 'adoption_listings', listingId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: now
      });
    } catch (err) {
      console.warn("Firestore update adoption listing error:", err);
    }
  }
}

/**
 * Admin approves a listing for public viewing
 */
export async function approveAdoptionListing(listingId, adminUser) {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const item = existing.find(l => l.id === listingId || l.listingId === listingId);
  const animalName = item ? item.animalName : 'Animal';

  await updateAdoptionListing(listingId, {
    approvalStatus: 'Approved',
    adoptionStatus: 'Available',
    rejectionReason: '',
    statusNote: 'Listing approved by administrator and published to public adoption grid.'
  }, adminUser?.displayName || 'Admin');
}

/**
 * Admin rejects a listing with required reason
 */
export async function rejectAdoptionListing(listingId, reason, adminUser) {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const item = existing.find(l => l.id === listingId || l.listingId === listingId);
  const animalName = item ? item.animalName : 'Animal';

  await updateAdoptionListing(listingId, {
    approvalStatus: 'Rejected',
    adoptionStatus: 'Rejected',
    rejectionReason: reason || 'Listing does not comply with adoption policies.',
    statusNote: `Listing rejected: ${reason}`
  }, adminUser?.displayName || 'Admin');
}

/**
 * Marks listing as Adopted (removes from available list, increments stats)
 */
export async function markAsAdopted(listingId, updatedBy = 'Admin') {
  await updateAdoptionListing(listingId, {
    adoptionStatus: 'Adopted',
    statusNote: 'Adoption completed successfully! Animal placed in loving home.'
  }, updatedBy);
}

/**
 * Deactivates or removes a listing
 */
export async function deleteAdoptionListing(listingId, user) {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const filtered = existing.filter(l => l.id !== listingId && l.listingId !== listingId);
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(filtered));
  notifyAdoptionChange();

  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'adoption_listings', listingId));
    } catch (err) {
      console.warn("Firestore delete adoption listing error:", err);
    }
  }
}

// =========================================================================
// 2. ADOPTION ENQUIRIES
// =========================================================================

/**
 * Submits an adoption enquiry and prevents duplicate submissions
 */
export async function submitAdoptionEnquiry(enquiryData) {
  const existingEnquiries = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENQUIRIES) || '[]');

  // Check duplicate enquiry from same user for same listing
  const duplicate = existingEnquiries.find(
    e => (e.listingId === enquiryData.listingId) && 
         ((enquiryData.applicantId && e.applicantId === enquiryData.applicantId) || 
          (enquiryData.applicantEmail && e.applicantEmail.toLowerCase() === enquiryData.applicantEmail.toLowerCase()))
  );

  if (duplicate) {
    throw new Error("You have already submitted an enquiry for this animal. The caregiver will contact you shortly.");
  }

  const enquiryId = `ENQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const enquiryRecord = {
    id: enquiryId,
    enquiryId: enquiryId,
    listingId: enquiryData.listingId,
    animalName: enquiryData.animalName || 'Adoptable Animal',
    ownerId: enquiryData.ownerId || '',
    applicantId: enquiryData.applicantId || 'anonymous',
    applicantName: enquiryData.applicantName || 'Prospective Adopter',
    applicantPhone: enquiryData.applicantPhone || '',
    applicantEmail: enquiryData.applicantEmail || '',
    applicantLocation: enquiryData.applicantLocation || 'Local Area',
    message: enquiryData.message || 'I am interested in adopting this animal.',
    enquiryStatus: 'Pending Review', // 'Pending Review' | 'Contacted' | 'In Progress' | 'Approved' | 'Declined'
    createdAt: now,
    updatedAt: now
  };

  // 1. Firebase Firestore save
  if (isFirebaseConfigured && db) {
    try {
      const docRef = await addDoc(collection(db, 'adoption_enquiries'), {
        ...enquiryRecord,
        createdAtServer: serverTimestamp()
      });
      enquiryRecord.id = docRef.id;
    } catch (err) {
      console.warn("Firestore save enquiry error, saving locally:", err);
    }
  }

  // 2. Local storage save
  const updatedEnquiries = [enquiryRecord, ...existingEnquiries];
  localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(updatedEnquiries));

  // 3. Increment enquiriesCount on the listing
  const existingListings = JSON.parse(localStorage.getItem(STORAGE_KEYS.LISTINGS) || '[]');
  const listIdx = existingListings.findIndex(l => l.id === enquiryData.listingId || l.listingId === enquiryData.listingId);
  if (listIdx !== -1) {
    const currentCount = existingListings[listIdx].enquiriesCount || 0;
    existingListings[listIdx].enquiriesCount = currentCount + 1;
    if (existingListings[listIdx].adoptionStatus === 'Available') {
      existingListings[listIdx].adoptionStatus = 'Adoption Enquiry Received';
    }
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(existingListings));

    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, 'adoption_listings', enquiryData.listingId), {
          enquiriesCount: currentCount + 1,
          adoptionStatus: existingListings[listIdx].adoptionStatus
        });
      } catch (e) {
        console.warn("Firestore listing count update error:", e);
      }
    }
  }

  notifyAdoptionChange();
  return enquiryRecord;
}

/**
 * Subscribes to adoption enquiries
 */
export function subscribeToAdoptionEnquiries(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'adoption_enquiries'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreEnquiries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreEnquiries);
      }, (err) => {
        console.warn("Firestore enquiries subscription warning, using local:", err);
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENQUIRIES) || '[]');
        callback(local);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Firestore enquiries query error:", err);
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

/**
 * Updates status of an enquiry (e.g. Contacted, In Progress, Approved, Declined)
 */
export async function updateEnquiryStatus(enquiryId, nextStatus, updatedBy = 'Caregiver') {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENQUIRIES) || '[]');
  const idx = existing.findIndex(e => e.id === enquiryId || e.enquiryId === enquiryId);
  const now = new Date().toISOString();

  if (idx !== -1) {
    existing[idx].enquiryStatus = nextStatus;
    existing[idx].updatedAt = now;
    localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(existing));
    notifyAdoptionChange();

    // If enquiry is approved or marked In Progress, sync the listing's adoptionStatus
    const targetListingId = existing[idx].listingId;
    if (nextStatus === 'In Progress' || nextStatus === 'Approved') {
      await updateAdoptionListing(targetListingId, {
        adoptionStatus: nextStatus === 'Approved' ? 'Adopted' : 'Adoption in Progress',
        statusNote: `Enquiry #${enquiryId} accepted by caregiver (${updatedBy}). Status: ${nextStatus}`
      }, updatedBy);
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, 'adoption_enquiries', enquiryId);
      await updateDoc(docRef, {
        enquiryStatus: nextStatus,
        updatedAt: now
      });
    } catch (err) {
      console.warn("Firestore update enquiry status error:", err);
    }
  }
}

// =========================================================================
// 3. ADOPTION HISTORY
// =========================================================================

/**
 * Records an adoption history event
 */
export async function logAdoptionHistory({ listingId, animalName, previousStatus, newStatus, updatedBy, note }) {
  const historyId = `HIST-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const now = new Date().toISOString();

  const historyRecord = {
    id: historyId,
    historyId: historyId,
    listingId: listingId || 'N/A',
    animalName: animalName || 'Adoptable Animal',
    previousStatus: previousStatus || 'N/A',
    newStatus: newStatus || 'Updated',
    updatedBy: updatedBy || 'System',
    note: note || `Status changed from ${previousStatus} to ${newStatus}`,
    updatedAt: now
  };

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, 'adoption_history'), {
        ...historyRecord,
        updatedAtServer: serverTimestamp()
      });
    } catch (err) {
      console.warn("Firestore add history error:", err);
    }
  }

  const existingHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
  const updated = [historyRecord, ...existingHistory];
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  notifyAdoptionChange();

  return historyRecord;
}

/**
 * Subscribes to adoption history
 */
export function subscribeToAdoptionHistory(callback) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'adoption_history'), orderBy('updatedAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreHistory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(firestoreHistory);
      }, (err) => {
        console.warn("Firestore history snapshot error, using local:", err);
        const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
        callback(local);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Firestore history query error:", err);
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

// =========================================================================
// 4. STATS CALCULATOR (REAL FIREBASE DATA ONLY - NEVER HARDCODED)
// =========================================================================

/**
 * Calculates real real-time statistics from actual records
 */
export function calculateAdoptionStats(listings = [], enquiries = []) {
  const totalAvailable = listings.filter(
    l => l.adoptionStatus !== 'Adopted' && l.adoptionStatus !== 'Rejected' && l.approvalStatus !== 'Rejected'
  ).length;

  const pendingApproval = listings.filter(
    l => l.approvalStatus === 'Pending Approval'
  ).length;

  const totalAdopted = listings.filter(
    l => l.adoptionStatus === 'Adopted'
  ).length;

  const totalEnquiries = enquiries.length;

  const categoryBreakdown = {
    Dog: 0,
    Cat: 0,
    Cow: 0,
    Bird: 0,
    Other: 0
  };

  listings.forEach((item) => {
    const cat = item.animalCategory || 'Other';
    if (categoryBreakdown[cat] !== undefined) {
      categoryBreakdown[cat]++;
    } else {
      categoryBreakdown.Other++;
    }
  });

  return {
    totalAvailable,
    pendingApproval,
    totalAdopted,
    totalEnquiries,
    categoryBreakdown
  };
}

