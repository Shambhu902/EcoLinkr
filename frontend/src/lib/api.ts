import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

import { API_BASE_URL } from '@/lib/config';
import { loadingBus } from '@/lib/loadingBus';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token from localStorage if present
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      loadingBus.start();
      const token = localStorage.getItem('ecolinkr_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Every request that started (request interceptor) ends exactly once: here on success/failure of the first attempt.
function endRequest() {
  if (typeof window !== 'undefined') loadingBus.end();
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'The request was invalid. Please check your input and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: 'This conflicts with existing data. Please refresh and try again.',
  413: 'The data you sent is too large.',
  422: 'Some of the information provided is invalid.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Something went wrong on our side. Please try again shortly.',
  502: 'The service is temporarily unavailable. Please try again shortly.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
  504: 'The server took too long to respond. Please try again.',
};

function getErrorMessage(error: AxiosError<any>): string {
  const data = error.response?.data;
  const serverMsg =
    (typeof data === 'string' ? undefined : data?.message || data?.error) ||
    (Array.isArray(data?.errors) ? data.errors.map((e: any) => e.message || e.msg || e).join(', ') : undefined);
  if (serverMsg && typeof serverMsg === 'string') return serverMsg;
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (!error.response) return 'Unable to reach the server. Check your connection and try again.';
  return STATUS_MESSAGES[error.response.status] || 'An unexpected error occurred. Please try again.';
}

// Response Interceptor: Format error messages & handle 401 refresh
api.interceptors.response.use(
  (response) => {
    endRequest();
    return response.data;
  },
  async (error: AxiosError<{ message?: string; error?: string }>) => {
    endRequest();
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const message = getErrorMessage(error);

    // If 401 unauthorized and refresh token exists, attempt rotation once
    if (error.response?.status === 401 && !originalRequest._retry && typeof window !== 'undefined') {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('ecolinkr_refresh_token');
      if (refreshToken && !originalRequest.url?.includes('/auth/login') && !originalRequest.url?.includes('/auth/refresh-token')) {
        try {
          const res: any = await axios.post(`${API_BASE_URL}/auth/refresh-token`, { refreshToken });
          if (res.data?.token) {
            localStorage.setItem('ecolinkr_token', res.data.token);
            if (res.data.refreshToken) {
              localStorage.setItem('ecolinkr_refresh_token', res.data.refreshToken);
            }
            originalRequest.headers.Authorization = `Bearer ${res.data.token}`;
            return axios(originalRequest).then((r) => r.data);
          }
        } catch (_refreshErr) {
          // Refresh failed
        }
      }
    }

    const err: any = new Error(message);
    err.code = (error.response?.data as any)?.code;
    err.data = error.response?.data;
    return Promise.reject(err);
  }
);

export default api;

// ==========================================
// 1. AUTH SERVICE API
// ==========================================
export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  registerAdmin: (data: any) => api.post('/auth/register-admin', data),
  login: (data: any) => api.post('/auth/login', data),
  refreshToken: (data: { refreshToken: string }) => api.post('/auth/refresh-token', data),
  logout: (data?: { refreshToken?: string }) => api.post('/auth/logout', data || {}),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  forgotPassword: (data: { email: string }) => api.post('/auth/forgot-password', data),
  resetPassword: (data: { email: string; otp: string; newPassword: string }) => api.post('/auth/reset-password', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => api.post('/auth/change-password', data),
  verifyEmail: (data: { email: string; otp: string }) => api.post('/auth/verify-email', data),
  resendOtp: (data: { email: string }) => api.post('/auth/resend-otp', data),
  getUsers: (params?: any) => api.get('/auth/users', { params }),
  getPendingRecyclers: () => api.get('/auth/recyclers/pending'),
  verifyRecycler: (id: string, data: { status: string; notes?: string }) =>
    api.put(`/auth/recyclers/${id}/verify`, data),
  updateUserStatus: (id: string, data: { accountStatus: string; reason?: string }) =>
    api.put(`/auth/users/${id}/status`, data),
  getNearbyRecyclers: (params?: { lat?: number; lng?: number }) =>
    api.get('/auth/recyclers/nearby', { params }),
  getUserById: (id: string) => api.get(`/auth/users/${id}`),
  getAdminStats: () => api.get('/auth/stats'),
};

// ==========================================
// 2. CATALOG SERVICE API
// ==========================================
export const catalogApi = {
  getCategories: () => api.get('/catalog/categories'),
  createCategory: (data: any) => api.post('/catalog/categories', data),
  addSubcategory: (categoryId: string, data: any) =>
    api.post(`/catalog/categories/${categoryId}/subcategories`, data),
  getMaterials: (params?: any) => api.get('/catalog/materials', { params }),
  getMaterialById: (id: string) => api.get(`/catalog/materials/${id}`),
  createMaterial: (data: any) => api.post('/catalog/materials', data),
  updateMaterial: (id: string, data: any) => api.put(`/catalog/materials/${id}`, data),
  deleteMaterial: (id: string) => api.delete(`/catalog/materials/${id}`),
  getValuation: (data: {
    materialId?: string;
    materialCode?: string;
    weight?: number;
    quantity?: number;
    condition?: string;
    city?: string;
    state?: string;
    recyclerId?: string;
  }) => api.post('/catalog/valuation', data),
  getPricing: (params?: any) => api.get('/catalog/pricing', { params }),
  updateBasePrice: (materialId: string, data: { basePricePerUnit: number; reason?: string; changedBy?: string }) =>
    api.put(`/catalog/pricing/${materialId}`, data),
  getPriceHistory: (materialId: string) => api.get(`/catalog/pricing/history/${materialId}`),
  setRecyclerPricing: (data: {
    materialId: string;
    recyclerId: string;
    recyclerName?: string;
    customPricePerUnit: number;
    notes?: string;
  }) => api.post('/catalog/pricing/recycler-override', data),
  getRecyclerPricing: (recyclerId: string) => api.get(`/catalog/pricing/recycler/${recyclerId}`),
  setLocationPricing: (data: any) => api.post('/catalog/pricing/location', data),
  getSafetyGuidelines: () => api.get('/catalog/safety'),
  getCatalogStats: () => api.get('/catalog/stats'),
};

// ==========================================
// 3. MARKETPLACE SERVICE API
// ==========================================
export const marketplaceApi = {
  // Listings
  getListings: (params?: any) => api.get('/marketplace/listings', { params }),
  getListingById: (id: string) => api.get(`/marketplace/listings/${id}`),
  createListing: (data: any) => api.post('/marketplace/listings', data),
  updateListing: (id: string, data: any) => api.put(`/marketplace/listings/${id}`, data),
  cancelListing: (id: string) => api.delete(`/marketplace/listings/${id}`),

  // Offers
  submitOffer: (data: {
    listingId: string;
    recyclerId?: string;
    recyclerName?: string;
    recyclerCompany?: string;
    offeredPricePerUnit: number;
    totalOfferedAmount: number;
    message?: string;
    validityDays?: number;
    proposedPickupDate?: string;
  }) => api.post('/marketplace/offers', data),
  getOffers: (params?: any) => api.get('/marketplace/offers', { params }),
  updateOffer: (id: string, data: any) => api.put(`/marketplace/offers/${id}`, data),
  withdrawOffer: (id: string) => api.post(`/marketplace/offers/${id}/withdraw`),
  acceptOffer: (offerId: string) => api.post(`/marketplace/offers/${offerId}/accept`),
  rejectOffer: (offerId: string) => api.post(`/marketplace/offers/${offerId}/reject`),

  // Transactions & Handover
  getTransactions: (params?: any) => api.get('/marketplace/transactions', { params }),
  getTransactionById: (id: string) => api.get(`/marketplace/transactions/${id}`),
  verifyQrCode: (id: string, data: { token: string; actor?: string }) =>
    api.post(`/marketplace/transactions/${id}/verify-qr`, data),
  submitHandoverEvidence: (
    id: string,
    data: {
      actor?: string;
      lat?: number;
      lng?: number;
      accuracyMeters?: number;
      photoUrl?: string;
    }
  ) => api.post(`/marketplace/transactions/${id}/handover`, data),
  confirmHandover: (
    id: string,
    data: {
      actualWeightMeasuredKg?: number;
      actualAmountPaid?: number;
      paymentMethod?: string;
      paymentNotes?: string;
      paymentReferenceId?: string;
    }
  ) => api.post(`/marketplace/transactions/${id}/confirm`, data),
  completeTransaction: (id: string, data?: { completionNotes?: string }) =>
    api.put(`/marketplace/transactions/${id}/complete`, data || {}),
  cancelTransaction: (id: string, data?: { reason?: string; actor?: string }) =>
    api.post(`/marketplace/transactions/${id}/cancel`, data || {}),
  disputeTransaction: (id: string, data: { reason: string; raisedBy?: string }) =>
    api.post(`/marketplace/transactions/${id}/dispute`, data),
  getMarketplaceStats: () => api.get('/marketplace/stats'),

  // Payments Management Layer
  getPaymentProviderStatus: () => api.get('/marketplace/payments/status'),
  getPayments: (params?: any) => api.get('/marketplace/payments', { params }),
  initiatePayment: (transactionId: string, data?: { amount?: number; paymentMethod?: string }) =>
    api.post(`/marketplace/payments/${transactionId}/initiate`, data || {}),
  verifyPayment: (
    transactionId: string,
    data: { paymentId?: string; signature?: string; paymentMethod?: string; notes?: string }
  ) => api.post(`/marketplace/payments/${transactionId}/verify`, data),
};

// ==========================================
// 4. AI SERVICE API
// ==========================================
export const aiApi = {
  classifyImage: (data: { imageUrl?: string; fileName?: string; hints?: string }) =>
    api.post('/ai/classify-image', data),
  submitFeedback: (id: string, data: { userConfirmed: boolean; userCorrectedCategory?: string }) =>
    api.post(`/ai/classify-image/${id}/feedback`, data),
  estimatePrice: (data: { category: string; weight?: number; quantity?: number; condition?: string }) =>
    api.post('/ai/estimate', data),
  checkFairness: (data: { offeredAmount: number; estimatedValue: number }) =>
    api.post('/ai/fairness', data),
  evaluateRiskScore: (data: {
    transactionId?: string;
    gpsDistanceMeters?: number;
    hasPhotoEvidence?: boolean;
    weightDiscrepancyPercent?: number;
  }) => api.post('/ai/risk-score', data),
  getInsights: (data?: { timeframe?: string }) =>
    api.post('/ai/insights', data || {}),
};

// ==========================================
// 5. MAPS SERVICE API (geocoding; map tiles are served via /maps/style.json)
// ==========================================
export const mapsApi = {
  geocode: (q: string, near?: { lat: number; lng: number }) =>
    api.get('/maps/geocode', { params: { q, limit: 5, ...(near ? { lat: near.lat, lng: near.lng } : {}) } }),
  reverse: (lat: number, lng: number) => api.get('/maps/reverse', { params: { lat, lng } }),
};
