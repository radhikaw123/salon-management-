import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { api } from './api';
import { fetchProfile } from './profile.service';
import { useSessionStore } from '../store/sessionStore';

export interface SignupData {
  firstName: string;
  lastName: string;
  organisationName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginData {
  role: 'owner' | 'reception' | 'staff';
  password: string;
  email?: string;   // owner
  loginId?: string; // reception and staff
}

// keeps the tokens on the phone so later requests can send them
async function saveSession(body: { data: { accessToken: string; refreshToken: string } }) {
  await SecureStore.setItemAsync('accessToken', body.data.accessToken);
  await SecureStore.setItemAsync('refreshToken', body.data.refreshToken);
  void fetchProfile().catch((error: unknown) => {
    if (__DEV__) console.warn('[auth] profile refresh after login failed:', error);
  });
}

export async function clearSession() {
  await SecureStore.deleteItemAsync('accessToken');
  await SecureStore.deleteItemAsync('refreshToken');
  useSessionStore.getState().setProfile(null);
}

export const signup = async (data: SignupData) => {
  const response = await api.post('/auth/register', data);
  await saveSession(response.data);
  return response.data;
};

export const login = async (data: LoginData) => {
  const response = await api.post('/auth/login', data, { timeout: 60000 });
  await saveSession(response.data);
  return response.data;
};

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return error.response.data?.message ?? error.response.data?.error ?? `Server error (${error.response.status})`;
    }
    if (error.code === 'ECONNABORTED') return 'The server took too long to answer.';
    return 'Cannot reach the server. Check that the backend is running and your phone is on the same Wi-Fi.';
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}