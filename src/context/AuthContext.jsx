import { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// ── Supabase setup ───────────────────────────────────────────────────────────
// Pull credentials from env vars. Without them, the app runs in demo mode
// (an in-memory provider profile, no real auth, no DB calls). To connect a
// real project, copy .env.example to .env.local and fill in:
//   VITE_SUPABASE_URL=https://<project>.supabase.co
//   VITE_SUPABASE_ANON_KEY=<your anon key>
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

const isDemoMode =
  !SUPABASE_URL ||
  !SUPABASE_ANON_KEY ||
  /^(your_|placeholder)/i.test(SUPABASE_URL);

const supabase = isDemoMode ? null : createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

if (isDemoMode) {
  // eslint-disable-next-line no-console
  console.info(
    '[NGX Portal] Running in demo mode — no Supabase credentials configured. ' +
    'Sign in at /login with demo@neurogenx.com / demo123.',
  );
}

const AuthContext = createContext(null);

// Demo user shown when no real Supabase project is configured.
const DEMO_USER = {
  id: 'demo-001',
  email: 'provider@neurogenx.com',
  user_metadata: {
    full_name: 'Dr. Sarah Mitchell',
    practice_name: 'Mitchell Pain & Wellness Center',
    phone: '(555) 234-5678',
    address: '1200 Medical Blvd, Suite 300',
    city: 'Dallas',
    state: 'TX',
    zip: '75201',
    npi: '1234567890',
    subscription_tier: 'Preferred Provider',
  },
};

const DEMO_STORAGE_KEY = 'ngx_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        if (session?.user) fetchProfile(session.user.id);
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        (_event, session) => {
          setUser(session?.user ?? null);
          if (session?.user) fetchProfile(session.user.id);
        },
      );

      return () => subscription.unsubscribe();
    }

    // Demo mode — restore from localStorage if previously signed in.
    const saved = localStorage.getItem(DEMO_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed);
      setProfile(parsed.user_metadata);
    }
    setLoading(false);
  }, []);

  const fetchProfile = async (userId) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('provider_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) setProfile(data);
  };

  const signIn = async (email, password) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    }

    if (email === 'demo@neurogenx.com' && password === 'demo123') {
      const newUser = { ...DEMO_USER, email };
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
      setProfile(newUser.user_metadata);
      return newUser;
    }
    throw new Error('Invalid credentials. Use demo@neurogenx.com / demo123 in demo mode.');
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      return;
    }
    localStorage.removeItem(DEMO_STORAGE_KEY);
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (updates) => {
    if (supabase) {
      const { error } = await supabase.auth.updateUser({ data: updates });
      if (error) throw error;
      const { error: profileError } = await supabase
        .from('provider_profiles')
        .upsert({ id: user.id, ...updates });
      if (profileError) throw profileError;
      return;
    }

    const updated = { ...user, user_metadata: { ...user.user_metadata, ...updates } };
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
    setUser(updated);
    setProfile(updated.user_metadata);
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, signIn, signOut, updateProfile, supabase, isDemoMode }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
