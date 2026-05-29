import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Demo mode: used when Supabase is not configured
const DEMO_USERS = {
  'applicant@demo.com': { id: 'demo-applicant-1', role: 'applicant', full_name: 'Amara Diallo', nationality: 'Sudan', displacement_status: 'Refugee', email: 'applicant@demo.com', onboarding_complete: true },
  'institution@demo.com': { id: 'demo-institution-1', role: 'institution', full_name: 'Global Admissions Office', institution_name: 'University of Edinburgh', institution_type: 'university', email: 'institution@demo.com', onboarding_complete: true },
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const demo = !isSupabaseConfigured();

  useEffect(() => {
    if (demo) {
      const saved = sessionStorage.getItem('demo_user');
      if (saved) {
        const p = JSON.parse(saved);
        setUser({ id: p.id, email: p.email });
        setProfile(p);
      }
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data);
    setLoading(false);
  }

  async function signIn(email, password) {
    if (demo) {
      const p = DEMO_USERS[email];
      if (!p || password !== 'demo1234') throw new Error('Invalid demo credentials. Use demo1234 as password.');
      sessionStorage.setItem('demo_user', JSON.stringify(p));
      setUser({ id: p.id, email: p.email });
      setProfile(p);
      return p;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signUp(email, password, role, extraData = {}) {
    if (demo) {
      const id = `demo-${role}-${Date.now()}`;
      const p = { id, role, email, onboarding_complete: false, ...extraData };
      sessionStorage.setItem('demo_user', JSON.stringify(p));
      setUser({ id, email });
      setProfile(p);
      return p;
    }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      role,
      email,
      ...extraData,
    });
    if (profileError) throw profileError;
    return data;
  }

  async function signOut() {
    if (demo) {
      sessionStorage.removeItem('demo_user');
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
  }

  async function updateProfile(updates) {
    if (demo) {
      const updated = { ...profile, ...updates };
      sessionStorage.setItem('demo_user', JSON.stringify(updated));
      setProfile(updated);
      return updated;
    }
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();
    if (error) throw error;
    setProfile(data);
    return data;
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, demo, signIn, signUp, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
