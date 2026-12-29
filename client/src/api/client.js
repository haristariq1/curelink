import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'curelink-token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const client = axios.create({ baseURL: `${API_URL}/api` });

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let handleSessionEnd = () => {};
export const onSessionEnd = (handler) => {
  handleSessionEnd = handler;
};

// Every request resolves to plain data and fails with a message people can read.
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && getToken()) handleSessionEnd();
    const message =
      error.response?.data?.message ?? 'CureLink could not be reached. Check your connection and try again.';
    return Promise.reject(new Error(message));
  },
);

// Leaves out empty filters, so the URL only carries what was chosen.
export const withoutEmpty = (filters) =>
  Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value != null));
