import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach JWT to every request if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('ksp_token');
  // const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────────
export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const logout = () => API.post('/auth/logout');

// ── Articles ──────────────────────────────────────────────────────
export const getArticles = (params) => API.get('/articles', { params });
export const getArticleById = (id) => API.get(`/articles/${id}`);
export const getMyArticles = () => API.get('/articles/user/mine');
export const createArticle = (data) => API.post('/articles', data);
export const updateArticle = (id, data) => API.put(`/articles/${id}`, data);
export const deleteArticle = (id) => API.delete(`/articles/${id}`);

// ── AI ────────────────────────────────────────────────────────────
export const aiImprove = (data) => API.post('/ai/improve', data);
export const aiSummarize = (data) => API.post('/ai/summarize', data);
export const aiTags = (data) => API.post('/ai/tags', data);

export default API;
