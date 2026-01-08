// Auth API Service - VERIFIED WORKING VERSION
// This version explicitly uses /api and logs what it's doing

import type { 
  User, 
  AuthResponse, 
  LoginCredentials, 
  RegisterCredentials, 
  Order, 
  UploadedFile 
} from '@/types/auth';

// ============================================
// CONFIGURATION - FIXED TO USE /api
// ============================================
const API_BASE_URL = '/api';

// Debug logging
console.log('🔧 authApi.ts loaded with API_BASE_URL:', API_BASE_URL);

// Token storage keys
const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';

// ============================================
// Token Management
// ============================================
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setTokens = (token: string, refreshToken?: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const clearTokens = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

// ============================================
// API Request Helper
// ============================================
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getToken();
  const fullUrl = `${API_BASE_URL}${endpoint}`;
  
  // Debug logging
  console.log('🌐 API Request:', {
    url: fullUrl,
    method: options.method || 'GET',
    hasToken: !!token
  });
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(fullUrl, {
    ...options,
    headers,
  });
  
  console.log('📡 API Response:', {
    url: fullUrl,
    status: response.status,
    ok: response.ok
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  
  return response.json();
};

// ============================================
// Auth API Endpoints
// ============================================
export const authApi = {
  // Register new user
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setTokens(response.token, response.refreshToken);
    return response;
  },

  // Login user
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    console.log('🔐 Attempting login...');
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setTokens(response.token, response.refreshToken);
    console.log('✅ Login successful');
    return response;
  },

  // Logout user
  logout: async (): Promise<void> => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      clearTokens();
    }
  },

  // Get current user profile
  getProfile: async (): Promise<User> => {
    return apiRequest<User>('/auth/me');
  },

  // Update user profile
  updateProfile: async (data: Partial<User>): Promise<User> => {
    return apiRequest<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    return apiRequest('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // Request password reset
  requestPasswordReset: async (email: string): Promise<void> => {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};

// ============================================
// Orders API Endpoints
// ============================================
export const ordersApi = {
  // Get user's orders
  getOrders: async (): Promise<Order[]> => {
    return apiRequest<Order[]>('/orders');
  },

  // Get single order
  getOrder: async (orderId: string): Promise<Order> => {
    return apiRequest<Order>(`/orders/${orderId}`);
  },
};

// ============================================
// Files API Endpoints
// ============================================
export const filesApi = {
  // Get user's uploaded files
  getFiles: async (): Promise<UploadedFile[]> => {
    return apiRequest<UploadedFile[]>('/files');
  },

  // Delete a file
  deleteFile: async (fileId: string): Promise<void> => {
    return apiRequest(`/files/${fileId}`, { method: 'DELETE' });
  },
};