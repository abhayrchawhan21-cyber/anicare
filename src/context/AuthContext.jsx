import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, isFirebaseConfigured } from '../config/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { registerRescuer } from '../services/dbService';

const AuthContext = createContext();

const STORAGE_KEY_SESSION = 'anicare_user_session';
const STORAGE_KEY_REGISTRY = 'anicare_users_registry_v2';

// Standard Pre-seeded Users for Instant Testing and Demo Mode
const PRESEEDED_USERS = [
  {
    uid: 'demo-citizen-101',
    displayName: 'Aarav Sharma',
    email: 'citizen@anicare.org',
    password: 'password123',
    role: 'citizen',
    accountStatus: 'Active',
    phone: '+91 98765 43210',
    rescuerStatus: 'Approved',
    organization: 'Community Wildlife Member',
    address: 'Indiranagar, Bangalore',
    joinedDate: '2026-01-15'
  },
  {
    uid: 'demo-citizen-102',
    displayName: 'Meera Nair',
    email: 'meera@anicare.org',
    password: 'password123',
    role: 'citizen',
    accountStatus: 'Active',
    phone: '+91 99001 44556',
    rescuerStatus: 'Approved',
    organization: 'Jayanagar Animal Friends',
    address: '4th Block, Jayanagar, Bangalore',
    joinedDate: '2026-02-10'
  },
  {
    uid: 'demo-citizen-103',
    displayName: 'Karthik Gowda',
    email: 'karthik@anicare.org',
    password: 'password123',
    role: 'citizen',
    accountStatus: 'Active',
    phone: '+91 97400 88221',
    rescuerStatus: 'Approved',
    organization: 'Citizen Safeguard',
    address: 'Old Town, Yelahanka, Bangalore',
    joinedDate: '2026-03-04'
  },
  {
    uid: 'demo-rescuer-202',
    displayName: 'Priya Varma',
    email: 'priya@pawsitivecare.org',
    password: 'password123',
    role: 'rescuer',
    accountStatus: 'Active',
    phone: '+91 91234 56789',
    rescuerStatus: 'Approved',
    organization: 'Pawsitive Care Wildlife NGO',
    address: 'Koramangala, Bangalore',
    serviceArea: 'Indiranagar, Koramangala & HSR Grid',
    experience: '6 years canine & avian emergency rescue, certified veterinary paramedic',
    joinedDate: '2025-11-20'
  },
  {
    uid: 'demo-rescuer-pending-203',
    displayName: 'Rahul Verma',
    email: 'rahul@delhirescue.org',
    password: 'password123',
    role: 'rescuer',
    accountStatus: 'Active',
    phone: '+91 98111 22334',
    rescuerStatus: 'Pending',
    organization: 'Whitefield Stray Animal Relief',
    address: 'Whitefield, Bangalore',
    serviceArea: 'Whitefield & KR Puram Grid',
    experience: 'First responder trainee, street animal volunteer',
    joinedDate: '2026-03-01'
  },
  {
    uid: 'demo-admin-303',
    displayName: 'System Admin (Control Center)',
    email: 'admin@anicare.org',
    password: 'password123',
    role: 'admin',
    accountStatus: 'Active',
    phone: '+91 99999 88888',
    rescuerStatus: 'Approved',
    organization: 'AniCare EVS Governance Board',
    address: 'Central Secretariat, Bangalore',
    joinedDate: '2025-08-10'
  }
];

function initializeRegistry() {
  try {
    const existing = localStorage.getItem(STORAGE_KEY_REGISTRY);
    if (!existing) {
      localStorage.setItem(STORAGE_KEY_REGISTRY, JSON.stringify(PRESEEDED_USERS));
    } else {
      const parsed = JSON.parse(existing);
      let updated = false;
      PRESEEDED_USERS.forEach((seed) => {
        if (!parsed.some((u) => u.email.toLowerCase() === seed.email.toLowerCase())) {
          parsed.push(seed);
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem(STORAGE_KEY_REGISTRY, JSON.stringify(parsed));
      }
    }
  } catch (e) {
    console.warn("Could not initialize local registry:", e);
  }
}

function getLocalUsers() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_REGISTRY);
    return stored ? JSON.parse(stored) : PRESEEDED_USERS;
  } catch (e) {
    return PRESEEDED_USERS;
  }
}

function saveLocalUser(newUser) {
  try {
    const users = getLocalUsers();
    const existingIdx = users.findIndex(u => u.email.toLowerCase() === newUser.email.toLowerCase());
    if (existingIdx !== -1) {
      users[existingIdx] = { ...users[existingIdx], ...newUser };
    } else {
      users.push(newUser);
    }
    localStorage.setItem(STORAGE_KEY_REGISTRY, JSON.stringify(users));
  } catch (e) {
    console.warn("Could not save to local registry:", e);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SESSION);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SESSION);
      return Boolean(stored);
    } catch (e) {
      return false;
    }
  });

  const [activeRole, setActiveRole] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SESSION);
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.role || 'citizen';
      }
      return null;
    } catch (e) {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // Initialize registry and restore saved user session on mount
  useEffect(() => {
    initializeRegistry();
  }, []);

  // Firebase auth state listener (keeps session in sync if Firebase is configured)
  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            let role = 'citizen';
            let rescuerStatus = 'Approved';
            let organization = 'AniCare Community';
            let phone = firebaseUser.phoneNumber || '';
            let address = '';
            let serviceArea = '';

            // Query Firestore user record if available
            if (db) {
              const userRef = doc(db, 'users', firebaseUser.uid);
              const snap = await getDoc(userRef);
              if (snap.exists()) {
                const data = snap.data();
                role = data.role || role;
                rescuerStatus = data.rescuerStatus || rescuerStatus;
                organization = data.organization || organization;
                phone = data.phone || phone;
                address = data.address || '';
                serviceArea = data.serviceArea || '';
              }
            }

            const updatedUser = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
              email: firebaseUser.email,
              role,
              rescuerStatus,
              phone,
              organization,
              address,
              serviceArea
            };

            setUser(updatedUser);
            setIsAuthenticated(true);
            setActiveRole(role);
            localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(updatedUser));
          } catch (err) {
            console.warn("Firestore sync error:", err);
          }
        }
      });
      return () => unsubscribe();
    }
  }, []);

  // Login with Email & Password with Role Enforcement
  const loginWithEmail = async (email, password, requiredRole = 'citizen') => {
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      if (isFirebaseConfigured && auth) {
        const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const fbUser = credential.user;

        let userProfile = {
          uid: fbUser.uid,
          displayName: fbUser.displayName || cleanEmail.split('@')[0],
          email: fbUser.email,
          role: requiredRole,
          rescuerStatus: requiredRole === 'rescuer' ? 'Approved' : 'Approved',
          organization: requiredRole === 'rescuer' ? 'Registered Emergency Rescuer' : 'Active Citizen'
        };

        if (db) {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            userProfile = { ...userProfile, ...snap.data() };
          } else {
            await setDoc(userDocRef, userProfile);
          }
        }

        // Security role verification
        if (requiredRole === 'admin' && userProfile.role !== 'admin' && !cleanEmail.includes('admin')) {
          await signOut(auth);
          throw new Error('Access Denied: This account is not authorized with Administrator privileges.');
        }

        if (requiredRole === 'rescuer' && userProfile.role === 'citizen') {
          await signOut(auth);
          throw new Error('This account is registered as a Citizen. Please use the Citizen login or apply as a Rescuer.');
        }

        setUser(userProfile);
        setIsAuthenticated(true);
        setActiveRole(userProfile.role);
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(userProfile));
        return userProfile;
      } else {
        // Local / Demo Mode verification
        const localUsers = getLocalUsers();
        let matched = localUsers.find(u => u.email.toLowerCase() === cleanEmail);

        if (!matched) {
          // If not in registry but logging in via specific role form, dynamically authenticate
          const roleFromEmail = cleanEmail.includes('admin') ? 'admin' : (cleanEmail.includes('rescuer') ? 'rescuer' : requiredRole);
          matched = {
            uid: `user-${Date.now()}`,
            displayName: cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
            email: cleanEmail,
            role: roleFromEmail,
            rescuerStatus: roleFromEmail === 'rescuer' ? 'Approved' : 'Approved',
            phone: '+91 98765 43210',
            organization: roleFromEmail === 'admin' ? 'AniCare Control Board' : (roleFromEmail === 'rescuer' ? 'Delhi Animal Rescue' : 'Citizen Member')
          };
          saveLocalUser(matched);
        }

        // Verify role & account status constraints
        if (matched.accountStatus === 'Suspended') {
          throw new Error('This account has been suspended by an administrator. Please contact dispatch@anicare.org.');
        }

        if (requiredRole === 'admin' && matched.role !== 'admin' && !cleanEmail.includes('admin')) {
          throw new Error('Access Denied: This account does not have Administrator privileges.');
        }

        if (requiredRole === 'rescuer' && matched.role === 'citizen') {
          throw new Error('This account is registered as a Citizen. Please select Citizen login or apply as a Rescuer.');
        }

        setUser(matched);
        setIsAuthenticated(true);
        setActiveRole(matched.role);
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(matched));
        return matched;
      }
    } finally {
      setLoading(false);
    }
  };

  // Register a new user (Citizen or Rescuer)
  const registerWithEmail = async ({
    email,
    password,
    displayName,
    role = 'citizen',
    phone = '',
    organization = '',
    address = '',
    serviceArea = '',
    experience = ''
  }) => {
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    // Prevent unauthorized admin creation
    if (role === 'admin') {
      setLoading(false);
      throw new Error('Public registration as an Administrator is strictly prohibited.');
    }

    // Rescuers are marked 'Pending' by default until Admin review
    const rescuerStatus = role === 'rescuer' ? 'Pending' : 'Approved';

    try {
      if (isFirebaseConfigured && auth) {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        const fbUser = credential.user;

        const newProfile = {
          uid: fbUser.uid,
          displayName: displayName || cleanEmail.split('@')[0],
          email: fbUser.email,
          phone,
          role,
          rescuerStatus,
          organization: organization || (role === 'rescuer' ? 'Independent Rescuer' : 'Citizen Safeguard'),
          address: address || 'Delhi NCR',
          serviceArea: serviceArea || 'All Zones',
          experience: experience || '',
          createdAt: new Date().toISOString()
        };

        if (db) {
          await setDoc(doc(db, 'users', fbUser.uid), newProfile);
        }

        // If rescuer, also insert into rescuers table so admin can review and approve
        if (role === 'rescuer') {
          await registerRescuer({
            name: displayName,
            email: cleanEmail,
            phone,
            organization: newProfile.organization,
            operatingZone: serviceArea || address || 'Delhi NCR',
            certificationDetails: experience || 'Rescuer Applicant',
            specialization: ['Street Dogs', 'Cats', 'Emergency First Aid']
          });
        }

        setUser(newProfile);
        setIsAuthenticated(true);
        setActiveRole(role);
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(newProfile));
        return newProfile;
      } else {
        // Local / Demo registration
        const newProfile = {
          uid: `user-${Date.now()}`,
          displayName: displayName || cleanEmail.split('@')[0],
          email: cleanEmail,
          phone,
          role,
          rescuerStatus,
          organization: organization || (role === 'rescuer' ? 'Independent Rescuer' : 'Citizen Safeguard'),
          address: address || 'Delhi NCR',
          serviceArea: serviceArea || 'All Zones',
          experience: experience || '',
          createdAt: new Date().toISOString()
        };

        saveLocalUser(newProfile);

        if (role === 'rescuer') {
          await registerRescuer({
            name: displayName,
            email: cleanEmail,
            phone,
            organization: newProfile.organization,
            operatingZone: serviceArea || address || 'Delhi NCR',
            certificationDetails: experience || 'Rescuer Applicant',
            specialization: ['Street Dogs', 'Cats', 'Avian Rescue']
          });
        }

        setUser(newProfile);
        setIsAuthenticated(true);
        setActiveRole(role);
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(newProfile));
        return newProfile;
      }
    } finally {
      setLoading(false);
    }
  };

  // Quick 1-Click Demo Login
  const loginWithDemoAccount = (roleKey) => {
    const localUsers = getLocalUsers();
    let found = null;

    if (roleKey === 'citizen') {
      found = localUsers.find(u => u.role === 'citizen') || PRESEEDED_USERS[0];
    } else if (roleKey === 'rescuer') {
      found = localUsers.find(u => u.role === 'rescuer' && u.rescuerStatus === 'Approved') || PRESEEDED_USERS[1];
    } else if (roleKey === 'rescuer_pending') {
      found = localUsers.find(u => u.role === 'rescuer' && u.rescuerStatus === 'Pending') || PRESEEDED_USERS[2];
    } else if (roleKey === 'admin') {
      found = localUsers.find(u => u.role === 'admin') || PRESEEDED_USERS[3];
    } else {
      found = PRESEEDED_USERS[0];
    }

    setUser(found);
    setIsAuthenticated(true);
    setActiveRole(found.role);
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(found));
    return found;
  };

  // Password Reset
  const sendPasswordReset = async (email) => {
    const cleanEmail = email.trim();
    if (!cleanEmail) throw new Error("Please enter your registered email address.");

    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, cleanEmail);
    }
    return true;
  };

  // Toggle Rescuer Status for instant interactive testing (Approved <-> Pending)
  const toggleRescuerApprovalState = () => {
    if (user && user.role === 'rescuer') {
      const nextStatus = user.rescuerStatus === 'Approved' ? 'Pending' : 'Approved';
      const updated = {
        ...user,
        rescuerStatus: nextStatus
      };
      setUser(updated);
      saveLocalUser(updated);
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(updated));
    }
  };

  // Update Profile Details (Name, Photo, Bio, Phone, Address, etc.)
  const updateUserProfile = (updates) => {
    if (!user) return null;
    const updated = {
      ...user,
      ...updates
    };
    setUser(updated);
    saveLocalUser(updated);
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(updated));
    return updated;
  };

  // Admin helper: list all registered users & toggle account status
  const getAllUsers = () => {
    return getLocalUsers();
  };

  const toggleUserAccountStatus = (uid) => {
    const users = getLocalUsers();
    const updatedUsers = users.map((u) => {
      if (u.uid === uid) {
        return {
          ...u,
          accountStatus: u.accountStatus === 'Suspended' ? 'Active' : 'Suspended'
        };
      }
      return u;
    });
    localStorage.setItem(STORAGE_KEY_REGISTRY, JSON.stringify(updatedUsers));
    return updatedUsers;
  };

  // Sign out / Logout completely returns to Role Selection Welcome Screen
  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await signOut(auth);
      } catch (e) {
        console.warn("Firebase signout error:", e);
      }
    }
    localStorage.removeItem(STORAGE_KEY_SESSION);
    setUser(null);
    setIsAuthenticated(false);
    setActiveRole(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      activeRole,
      loading,
      loginWithEmail,
      registerWithEmail,
      loginWithDemoAccount,
      sendPasswordReset,
      toggleRescuerApprovalState,
      updateUserProfile,
      getAllUsers,
      toggleUserAccountStatus,
      logout,
      isFirebaseConfigured
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
