// API Service - Handles requests to the backend server with automatic JWT authorization header inclusion.

const BASE_URL = '/api';

const getHeaders = (isMultipart = false) => {
  const headers = {};
  const token = localStorage.getItem('chronomind_token');
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong with the API call.');
  }
  return data;
};

export const API = {
  async get(endpoint) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API GET [${endpoint}] failed:`, error);
      throw error;
    }
  },

  async post(endpoint, body, isMultipart = false) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: getHeaders(isMultipart),
        body: isMultipart ? body : JSON.stringify(body)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API POST [${endpoint}] failed:`, error);
      throw error;
    }
  },

  async put(endpoint, body) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(body)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API PUT [${endpoint}] failed:`, error);
      throw error;
    }
  },

  async delete(endpoint) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API DELETE [${endpoint}] failed:`, error);
      throw error;
    }
  },

  // Auth Group
  auth: {
    login: (credentials) => API.post('/auth/login', credentials),
    register: (userData) => API.post('/auth/register', userData),
    forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
    getProfile: () => API.get('/auth/profile'),
    updateProfile: (profileData) => API.put('/auth/profile', profileData),
    deleteAccount: () => API.delete('/auth/account')
  },

  // Twin & Library Group
  twins: {
    upload: (formData) => API.post('/twins/upload', formData, true),
    getDocuments: () => API.get('/twins/documents'),
    renameDocument: (id, title) => API.put(`/twins/documents/${id}`, { title }),
    deleteDocument: (id) => API.delete(`/twins/documents/${id}`),
    addQna: (qna) => API.post('/twins/qna', qna),
    train: () => API.post('/twins/train', {}),
    // New Upgraded API Endpoints
    addMemory: (memory) => API.post('/twins/memory', memory),
    getMemories: () => API.get('/twins/memories'),
    deleteMemory: (id) => API.delete(`/twins/memories/${id}`),
    uploadVoice: (formData) => API.post('/twins/voice-upload', formData, true),
    ask: (question) => API.post('/twins/ask', { question }),
    speak: (text) => API.post('/twins/speak', { text })
  },

  // Chat Group
  chats: {
    sendMessage: (question) => API.post('/chats/message', { question }),
    getHistory: () => API.get('/chats/history'),
    clearHistory: () => API.delete('/chats/history'),
    getPublicProfile: (userId) => API.get(`/chats/public-profile/${userId}`),
    sendPublicMessage: (userId, question) => API.post(`/chats/public/${userId}`, { question })
  },

  // Analytics Group
  analytics: {
    getUserAnalytics: () => API.get('/analytics')
  },

  // Admin supervision group
  admin: {
    getDashboard: () => API.get('/admin/dashboard'),
    getUsers: () => API.get('/admin/users'),
    toggleRole: (userId) => API.put(`/admin/users/${userId}/role`, {}),
    deleteUser: (userId) => API.delete(`/admin/users/${userId}`),
    getDocuments: () => API.get('/admin/documents')
  }
};
