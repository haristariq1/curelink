import { client } from './client.js';

export const register = (details) => client.post('/auth/register', details);
export const login = (details) => client.post('/auth/login', details);
export const getProfile = () => client.get('/auth/me');
export const updateProfile = (details) => client.put('/auth/me', details);
export const changePassword = (details) => client.put('/auth/password', details);
