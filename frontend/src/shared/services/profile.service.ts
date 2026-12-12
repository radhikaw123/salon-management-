import { api } from './api';
import { useSessionStore, type Profile } from '../store/sessionStore';

const initialsOf = (name: string) => {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return (p.length > 1 ? p[0][0] + p[p.length - 1][0] : (p[0] ?? '').slice(0, 2)).toUpperCase();
};

export async function fetchProfile(): Promise<Profile> {
  const { data } = await api.get('/auth/me');
  const raw = data.data.profile;
  const profile: Profile = { ...raw, initials: initialsOf(raw.name) };
  useSessionStore.getState().setProfile(profile);
  return profile;
}