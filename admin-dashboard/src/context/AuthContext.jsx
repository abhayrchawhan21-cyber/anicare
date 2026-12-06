import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, isFirebaseConfigured } from '../config/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            // Check role in Firestore users collection
            let role = 'citizen';
            if (db) {
              const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
              if (userDoc.exists()) {
                role = userDoc.data().role || 'citizen';
              }
            }
            
            // Allow if role is admin OR email contains admin (for college demo testing)
            const hasAdminRights = role === 'admin' || (firebaseUser.email && firebaseUser.email.toLowerCase().includes('admin'));

            if (hasAdminRights) {
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || 'System Admin',
                role: 'admin'
              });
              setIsAdmin(true);
              setAuthError('');
            } else {
              // Unauthorized user
              await signOut(auth);
              setUser(null);
              setIsAdmin(false);
              setAuthError('Access Denied: Your account does not have Administrator role privileges.');
            }
          } catch (err) {
            console.warn("Error verifying admin role:", err);
            // Fallback for demo email match
            if (firebaseUser.email && firebaseUser.email.toLowerCase().includes('admin')) {
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: 'System Admin',
                role: 'admin'
              });
              setIsAdmin(true);
              setAuthError('');
            } else {
              await signOut(auth);
              setUser(null);
              setIsAdmin(false);
              setAuthError('Access Denied: Admin authorization required.');
            }
          }
        } else {
          setUser(null);
          setIsAdmin(false);
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // Local persistent demo state (when Firebase env vars not configured yet)
      const storedAdmin = localStorage.getItem('anicare_admin_session');
      if (storedAdmin) {
        setUser(JSON.parse(storedAdmin));
        setIsAdmin(true);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    }
  }, []);

  const loginWithEmail = async (email, password) => {
    setAuthError('');
    if (isFirebaseConfigured && auth) {
      try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        return credential.user;
      } catch (err) {
        throw new Error(err.message || 'Authentication failed. Please check credentials.');
      }
    } else {
      // Demo Mode Login logic (for testing when Firebase keys are default)
      if (email.toLowerCase().includes('admin') || email === 'admin@anicare.org') {
        const adminUser = {
          uid: 'ADMIN-LOCAL-001',
          email: email,
          displayName: 'System Admin (Control Center)',
          role: 'admin'
        };
        localStorage.setItem('anicare_admin_session', JSON.stringify(adminUser));
        setUser(adminUser);
        setIsAdmin(true);
        return adminUser;
      } else {
        throw new Error('Access Denied: Only authorized admin accounts (admin@anicare.org) can log in.');
      }
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem('anicare_admin_session');
    setUser(null);
    setIsAdmin(false);
    setAuthError('');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAdmin,
      loading,
      authError,
      loginWithEmail,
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
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
