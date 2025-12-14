import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// JWT interceptor - get token from localStorage (store might not be ready)
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect on 401 if we're already on login page (for inactive account warnings)
    if (error.response?.status === 401) {
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      if (currentPath !== '/login' && typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: FormData) => api.post('/auth/register', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  login: (data: { username: string; password: string }) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Book API
export const bookAPI = {
  getAll: () => api.get('/books'),
  search: (params: {
    query?: string;
    author?: string;
    category?: string;
    publisher?: string;
    collection?: string;
    year?: number;
  }) => api.get('/books/search', { params }),
  getById: (id: number) => api.get(`/books/${id}`),
  create: (data: FormData) => api.post('/books', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id: number, data: FormData) => api.put(`/books/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id: number) => api.delete(`/books/${id}`),
  downloadPDF: (id: number) => api.get(`/books/${id}/pdf`, { responseType: 'blob' }),
  addCopy: (id: number, copyNumber: string, numberOfCopies?: number) => {
    if (numberOfCopies && numberOfCopies > 0) {
      return api.post(`/books/${id}/copies`, null, {
        params: { numberOfCopies },
      });
    } else {
      return api.post(`/books/${id}/copies`, null, {
        params: { copyNumber },
      });
    }
  },
  getCopies: (id: number) => api.get(`/books/${id}/copies`),
};

// Category API
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (data: { name: string; description?: string }) => api.post('/categories', data),
  update: (id: number, data: { name: string; description?: string }) => api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

// Loan API
export const loanAPI = {
  getActive: () => api.get('/loans/active'),
  getHistory: () => api.get('/loans/history'),
  getOverdue: () => api.get('/loans/overdue'),
  getMyLoans: () => api.get('/loans/my-loans'),
  create: (data: {
    userId: number;
    copyId: number;
    borrowDate: string;
    dueDate: string;
  }) => api.post('/loans', null, { params: data }),
  returnBook: (id: number) => api.put(`/loans/${id}/return`),
};

// User API
export const userAPI = {
  getAll: () => api.get('/users'),
  getPending: () => api.get('/users/pending'),
  activate: (id: number) => api.put(`/users/${id}/activate`),
  deactivate: (id: number) => api.put(`/users/${id}/deactivate`),
  delete: (id: number) => api.delete(`/users/${id}`),
  downloadIdDocument: (id: number) => api.get(`/users/${id}/id-document`, { 
    responseType: 'blob',
    headers: {
      'Accept': 'application/pdf, image/jpeg, image/png, application/octet-stream'
    }
  }),
};

export default api;

