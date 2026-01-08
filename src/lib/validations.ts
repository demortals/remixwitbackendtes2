// API Base URL - uses /api prefix which nginx will proxy to backend
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Generic API request handler with automatic error handling
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      credentials: 'include', // ✅ CRITICAL: Include cookies for sessions
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return {} as T;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

/**
 * Auth API
 */
export const auth = {
  /**
   * Login with email and password
   */
  login: (email: string, password: string) =>
    apiRequest<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  /**
   * Register new user
   */
  register: (email: string, password: string, name?: string) =>
    apiRequest<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),

  /**
   * Get current authenticated user
   */
  me: () => apiRequest<{ user: User }>('/auth/me'),

  /**
   * Logout current user
   */
  logout: () =>
    apiRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
    }),

  /**
   * Check if current user is admin
   */
  checkAdmin: () => apiRequest<{ isAdmin: boolean; user: User }>('/auth/check-admin'),
};

/**
 * Products API
 */
export const products = {
  getAll: () => apiRequest<Product[]>('/products'),
  
  getById: (id: string) => apiRequest<Product>(`/products/${id}`),
  
  create: (product: Partial<Product>) =>
    apiRequest<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  
  update: (id: string, product: Partial<Product>) =>
    apiRequest<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  
  delete: (id: string) =>
    apiRequest(`/products/${id}`, {
      method: 'DELETE',
    }),
};

/**
 * Reviews API
 */
export const reviews = {
  getByProduct: (productId: string) =>
    apiRequest<Review[]>(`/reviews/product/${productId}`),
  
  create: (review: Partial<Review>) =>
    apiRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(review),
    }),
  
  update: (id: string, review: Partial<Review>) =>
    apiRequest<Review>(`/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(review),
    }),
  
  delete: (id: string) =>
    apiRequest(`/reviews/${id}`, {
      method: 'DELETE',
    }),
};

/**
 * Orders API
 */
export const orders = {
  getAll: () => apiRequest<Order[]>('/orders'),
  
  getById: (id: string) => apiRequest<Order>(`/orders/${id}`),
  
  create: (order: Partial<Order>) =>
    apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),
  
  updateStatus: (id: string, status: string) =>
    apiRequest<Order>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

/**
 * Type definitions
 */
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  sku: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  status: string;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
}