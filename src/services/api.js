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
  // SQL Server authentication (Production)
  register: (userData) =>
    api.post('/auth-sql/register', userData),
  
  login: (username, password) =>
    api.post('/auth-sql/login', { username, password }),
  
  changePassword: (currentPassword, newPassword) =>
    api.post('/auth-sql/change-password', { currentPassword, newPassword }),
  
  verifyToken: () => 
    api.get('/auth-sql/verify'),
};

// Helper functions
export const registerUser = (userData) => authAPI.register(userData);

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
  
  getQuoteById: (quoteId) =>
    api.get(`/customer/quotes/${quoteId}`),
  
  deleteQuote: (quoteId) =>
    api.delete(`/customer/quotes/${quoteId}/delete`),
  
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
  
  getPolicyDocuments: () =>
    api.get('/customer/policy-documents'),
  
  getPolicyDocumentByQuote: (quoteId) =>
    api.get(`/customer/policy-document/${quoteId}`),
};

// Underwriter API calls
export const underwriterAPI = {
  // Quote review endpoints
  getQuotes: () => 
    api.get('/underwriter/quotes'),
  
  // Get AI-powered review with documents, summary, eligibility check
  getAIReview: (quoteId) =>
    api.get(`/underwriter/quote/${quoteId}/ai-review`),
  
  // Generate policy PDF for bound quotes
  generatePolicyPDF: (quoteId) =>
    api.get(`/underwriter/quote/${quoteId}/generate-policy-pdf`, { responseType: 'blob' }),
  
  updateQuoteStatus: (quoteId, data) => 
    api.post(`/underwriter/quote/${quoteId}/update-status`, data),
  
  getDashboardStats: () => 
    api.get('/underwriter/dashboard/stats'),
  
  // Legacy policy submission endpoints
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
  
  analyzeFraud: (claimId) =>
    api.post(`/adjuster/claim/${claimId}/fraud-analysis`),
  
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

// Admin API calls
export const adminAPI = {
  getDashboardStats: () => 
    api.get('/admin/dashboard/stats'),
  
  getUsers: () => 
    api.get('/admin/users'),
  
  getUser: (userId) =>
    api.get(`/admin/users/${userId}`),
  
  updateUser: (userId, data) =>
    api.put(`/admin/users/${userId}`, data),
  
  deactivateUser: (userId) =>
    api.post(`/admin/users/${userId}/deactivate`),
  
  activateUser: (userId) =>
    api.post(`/admin/users/${userId}/activate`),
  
  resetUserPassword: (userId, newPassword) =>
    api.post(`/admin/users/${userId}/reset-password`, { newPassword }),
  
  getMonthlyReport: (monthOffset = 0) => 
    api.get('/admin/reports/monthly', { params: { month_offset: monthOffset } }),
  
  // Roles & Permissions
  getRoles: () =>
    api.get('/admin/roles'),
  
  getRolePermissions: (roleId) =>
    api.get(`/admin/roles/${roleId}/permissions`),
  
  assignPermissionToRole: (roleId, permissionId) =>
    api.post(`/admin/roles/${roleId}/permissions`, { permissionId }),
  
  revokePermissionFromRole: (roleId, permissionId) =>
    api.delete(`/admin/roles/${roleId}/permissions/${permissionId}`),
  
  getAllPermissions: () =>
    api.get('/admin/permissions'),
  
  // Audit Logs
  getAuditLogs: (params) =>
    api.get('/admin/audit-logs', { params }),
  
  // Multi-Role Management
  getUserRoles: (userId) =>
    api.get(`/admin/users/${userId}/roles`),
  
  assignUserRoles: (userId, roleIds) =>
    api.post(`/admin/users/${userId}/roles`, { roleIds }),
  
  removeUserRole: (userId, roleId) =>
    api.delete(`/admin/users/${userId}/roles/${roleId}`),
  
  // Fraud Rules Management
  getFraudRules: () => 
    api.get('/admin/fraud-rules'),
  
  updateFraudRule: (ruleId, data) => 
    api.put(`/admin/fraud-rules/${ruleId}`, data),
  
  // Coverage Rules Management
  getCoverageRules: () => 
    api.get('/admin/coverage-rules'),
  
  updateCoverageRule: (ruleId, data) => 
    api.put(`/admin/coverage-rules/${ruleId}`, data),
};

export default api;
