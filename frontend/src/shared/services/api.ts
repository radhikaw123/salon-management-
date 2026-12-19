import axios from 'axios';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

// The backend runs on the same PC as Metro, so reuse Metro's address.
const metroHost = (Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost)?.split(':')[0];
export const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${metroHost ?? '192.168.1.2'}:5000/v1`;

if (__DEV__) console.log('[api] base URL:', BASE_URL);

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (__DEV__) {
      console.warn('[api] failed:', err.config?.method?.toUpperCase(), `${err.config?.baseURL ?? ''}${err.config?.url ?? ''}`, err.code, err.response?.status);
    }
    return Promise.reject(err);
  },
);