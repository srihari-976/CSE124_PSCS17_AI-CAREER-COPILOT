const API_BASE = 'http://localhost:8000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const api = {
  // Jobs
  getJobs: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE}/api/jobs?${params}`);
    return response.json();
  },

  // Bookmarks
  bookmarkJob: async (jobId) => {
    const response = await fetch(`${API_BASE}/api/bookmark`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ job_id: jobId })
    });
    return response.json();
  },

  getBookmarks: async () => {
    const response = await fetch(`${API_BASE}/api/bookmarks`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  // Applications
  applyJob: async (jobId, notes = '') => {
    const response = await fetch(`${API_BASE}/api/apply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ job_id: jobId, notes })
    });
    return response.json();
  },

  getApplications: async () => {
    const response = await fetch(`${API_BASE}/api/applications`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  // Resume
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE}/api/upload-resume`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData
    });
    return response.json();
  },

  // Analytics
  getAnalytics: async () => {
    const response = await fetch(`${API_BASE}/api/analytics`);
    return response.json();
  },

  // Chat
  chat: async (query) => {
    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Chat API error:', error);
      throw error;
    }
  }
};