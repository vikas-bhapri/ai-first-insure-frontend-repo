/**
 * API Service
 * Centralized Axios configuration and API calls
 */
import axios from 'axios';

// Base API URL - point directly to backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Must match backend CORS supports_credentials
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_role');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (username, password) => 
    api.post('/auth/login', { username, password }),
  
  register: (userData) => 
    api.post('/auth/register', userData),
  
  verifyToken: () => 
    api.get('/auth/verify'),
  
  logout: () => 
    api.post('/auth/logout'),
};

// Customer API calls
export const customerAPI = {
  extractAadhar: (imageBase64) =>
    api.post('/customer/extract-aadhar', { image: imageBase64 }),
  
  uploadQuoteDocument: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', 'quote-supporting');
    return api.post('/customer/upload-quote-document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  submitQuote: (data) =>
    api.post('/customer/submit-quote', data),
  
  getQuotes: () =>
    api.get('/customer/quotes'),
  
  deleteQuote: (quoteId) =>
    api.delete(`/customer/quotes/${quoteId}`),
  
  processPayment: (data) =>
    api.post('/customer/process-payment', data),
  
  submitClaim: (data) => {
    // Check if data is FormData (contains files)
    if (data instanceof FormData) {
      return api.post('/customer/submit-claim', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    // Otherwise send as JSON
    return api.post('/customer/submit-claim', data);
  },
  
  submitQuoteRequest: (data) => 
    api.post('/customer/quote-request', data),
  
  uploadKYC: (policyId, file) => {
    const formData = new FormData();
    formData.append('policy_id', policyId);
    formData.append('file', file);
    return api.post('/customer/upload-kyc', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  getPolicies: () => 
    api.get('/customer/policies'),
  
  getPolicyStatus: (policyId) => 
    api.get(`/customer/policy/${policyId}`),
  
  submitFNOL: (data) => 
    api.post('/customer/fnol', data),
  
  uploadClaimDocuments: (claimId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/customer/claim/${claimId}/upload-documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  getClaims: () => 
    api.get('/customer/claims'),
};

// Underwriter API calls
export const underwriterAPI = {
  getSubmissions: () => 
    api.get('/underwriter/submissions'),
  
  summarizeSubmission: (policyId) => 
    api.post(`/underwriter/submission/${policyId}/summarize`),
  
  eligibilityCheck: (policyId) => 
    api.post(`/underwriter/submission/${policyId}/eligibility-check`),
  
  makeDecision: (policyId, decision) => 
    api.post(`/underwriter/submission/${policyId}/decision`, decision),
  
  issuePolicy: (policyId, data) => 
    api.post(`/underwriter/policy/${policyId}/issue`, data),
  
  getDashboard: () => 
    api.get('/underwriter/dashboard'),
};

// Adjuster API calls
export const adjusterAPI = {
  getAllClaims: async () => {
    const response = await api.get('/adjuster/claims');
    return response.data;
  },
  
  getClaims: () => 
    api.get('/adjuster/claims'),
  
  updateClaimStatus: (claimId, data) => {
    // Check if data is FormData (contains files)
    if (data instanceof FormData) {
      return api.post(`/adjuster/claim/${claimId}/update-status`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    // Otherwise send as JSON
    return api.post(`/adjuster/claim/${claimId}/update-status`, data);
  },
  
  assignClaim: (claimId) => 
    api.post(`/adjuster/claim/${claimId}/assign`),
  
  summarizeFNOL: (claimId) => 
    api.post(`/adjuster/claim/${claimId}/summarize`),
  
  coverageQA: (claimId, question) => 
    api.post(`/adjuster/claim/${claimId}/coverage-qa`, { question }),
  
  requestDocuments: (claimId, missingItems) => 
    api.post(`/adjuster/claim/${claimId}/request-documents`, { missing_items: missingItems }),
  
  triageClaim: (claimId) => 
    api.post(`/adjuster/claim/${claimId}/triage`),
  
  settleClaim: (claimId, data) => 
    api.post(`/adjuster/claim/${claimId}/settle`, data),
  
  getDashboard: () => 
    api.get('/adjuster/dashboard'),
};

// SIU API calls
export const siuAPI = {
  getClaims: () => 
    api.get('/siu/claims'),
  
  assignClaim: (claimId) => 
    api.post(`/siu/claim/${claimId}/assign`),
  
  getFraudSignals: (claimId) => 
    api.get(`/siu/claim/${claimId}/fraud-signals`),
  
  submitRecommendation: (claimId, data) => 
    api.post(`/siu/claim/${claimId}/recommendation`, data),
  
  updateFraudSignals: (claimId, signals) => 
    api.post(`/siu/claim/${claimId}/update-fraud-signals`, { fraud_signals: signals }),
  
  getDashboard: () => 
    api.get('/siu/dashboard'),
};

export default api;
