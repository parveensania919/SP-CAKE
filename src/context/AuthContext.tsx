import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  signInAnonymously
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  adminEmail: string;
  loginWithCredentials: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  toggleAdminMode: () => void;
}

const ADMIN_EMAILS = ['sp@gmail.com', 'parveensania919@gmail.com', 'admin@sweetdelights.com', 'admin@spcakes.com'];
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminSessionEmail, setAdminSessionEmail] = useState<string>(() => {
    return localStorage.getItem('sp_admin_email') || '';
  });
  const [overrideAdmin, setOverrideAdmin] = useState<boolean>(() => {
    return localStorage.getItem('sd_admin_override') === 'true' || Boolean(localStorage.getItem('sp_admin_email'));
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = Boolean(
    overrideAdmin ||
    adminSessionEmail ||
    (user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase()))
  );

  const loginWithCredentials = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    // Check against SP Admin Credentials
    const isValidSPAdmin = 
      (cleanUser === 'sp@gmail.com' || cleanUser === 'sp' || cleanUser === 'admin' || cleanUser === 'parveensania919@gmail.com') &&
      cleanPass === 'SP@123456';

    if (isValidSPAdmin) {
      const activeEmail = cleanUser.includes('@') ? cleanUser : 'sp@gmail.com';
      setAdminSessionEmail(activeEmail);
      setOverrideAdmin(true);
      localStorage.setItem('sp_admin_email', activeEmail);
      localStorage.setItem('sd_admin_override', 'true');
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid admin username or password. Please use username SP@GMAIL.COM and password SP@123456'
    };
  };

  const logoutAdmin = async () => {
    setAdminSessionEmail('');
    setOverrideAdmin(false);
    localStorage.removeItem('sp_admin_email');
    localStorage.removeItem('sd_admin_override');
    if (user) {
      await fbSignOut(auth);
    }
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      // User intentionally closed popup or cancelled
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request' ||
        err?.code === 'auth/user-cancelled'
      ) {
        return;
      }
      // If popup was blocked by iframe/browser security policies, attempt guest sign in fallback
      if (err?.code === 'auth/popup-blocked') {
        try {
          await signInAnonymously(auth);
        } catch (guestErr) {
          // Silent fallback
        }
        return;
      }
      console.warn('Google Sign-in notice:', err?.message || err);
    }
  };

  const signInAsGuest = async () => {
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.warn('Guest login notice:', err?.message || err);
    }
  };

  const signOut = async () => {
    await fbSignOut(auth);
    await logoutAdmin();
  };

  const toggleAdminMode = () => {
    const next = !overrideAdmin;
    setOverrideAdmin(next);
    if (!next) {
      setAdminSessionEmail('');
      localStorage.removeItem('sp_admin_email');
    } else {
      setAdminSessionEmail('sp@gmail.com');
      localStorage.setItem('sp_admin_email', 'sp@gmail.com');
    }
    localStorage.setItem('sd_admin_override', next ? 'true' : 'false');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        adminEmail: adminSessionEmail || user?.email || (isAdmin ? 'sp@gmail.com' : ''),
        loginWithCredentials,
        signInWithGoogle,
        signInAsGuest,
        signOut,
        logoutAdmin,
        toggleAdminMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
