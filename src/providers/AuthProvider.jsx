import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import {
  getSupabaseProfile,
  loginWithCredentials,
  logoutSession,
  restoreSupabaseSession,
} from '../services/authService';
import { hasPermission } from '../utils/permissions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      setAuthError(
        'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.'
      );
      return undefined;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT') {
          setUser(null);
          return;
        }
        if (session && event !== 'INITIAL_SESSION') {
          setTimeout(() => {
            getSupabaseProfile(session.user)
              .then((profile) => {
                if (active) {
                  setUser(profile);
                  setAuthError('');
                }
              })
              .catch((error) => {
                if (active) {
                  setUser(null);
                  setAuthError(error?.message || 'Profil pengguna tidak dapat dimuat.');
                }
              });
          }, 0);
        }
      }
    );

    restoreSupabaseSession()
      .then((session) => {
        if (active) {
          setUser(session);
          setAuthError('');
        }
      })
      .catch((error) => {
        if (active) {
          setUser(null);
          setAuthError(error?.message || 'Sesi Supabase tidak dapat dipulihkan.');
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (credentials) => {
    setAuthLoading(true);
    try {
      const session = await loginWithCredentials(credentials);
      setUser(session);
      setAuthError('');
      return session;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthLoading(true);
    let logoutError = '';
    try {
      await logoutSession();
      setAuthError('');
    } catch (error) {
      logoutError = error?.message || 'Sesi Supabase tidak dapat diakhiri.';
      setAuthError(logoutError);
    } finally {
      setUser(null);
      setAuthLoading(false);
    }
    return logoutError;
  }, []);

  const can = useCallback(
    (permissionKey) => hasPermission(user?.role, permissionKey),
    [user?.role]
  );

  return (
    <AuthContext.Provider value={{ user, authLoading, authError, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return context;
}
