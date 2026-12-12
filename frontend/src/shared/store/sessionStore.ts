import { create } from 'zustand';

export interface Profile {
  id: string;
  role: 'owner' | 'reception' | 'staff';
  name: string;
  email: string;
  loginId?: string;
  phone?: string;
  organisation: string;
  specialization?: string;
  workingShift?: string;
  initials: string;
}

export const useSessionStore = create<{ profile: Profile | null; setProfile: (p: Profile | null) => void }>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));