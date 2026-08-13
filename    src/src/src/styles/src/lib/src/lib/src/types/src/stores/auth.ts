import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  activeCompanyId: string | null;
  init: () => Promise<void>;
  setActiveCompany: (id: string) => void;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  session: null,
  loading: true,
  activeCompanyId: null,

  init: async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session, user: data.session?.user ?? null, loading: false });
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null, loading: false });
    });
  },

  setActiveCompany: (id) => {
    localStorage.setItem('active_company_id', id);
    set({ activeCompanyId: id });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, activeCompanyId: null });
  },
}));