// Base API hook for making requests to self-hosted backend
import { useState, useCallback } from 'react';
import { API_CONFIG } from '@/config/api';
import { getToken } from '@/services/authApi';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
}

export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const request = useCallback(async (
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<T | null> => {
    const { skipAuth, ...fetchOptions } = options;
    
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const token = getToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      };

      if (token && !skipAuth) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
        ...fetchOptions,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      setState({ data, loading: false, error: null });
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setState(prev => ({ ...prev, loading: false, error: message }));
      return null;
    }
  }, []);

  const get = useCallback((endpoint: string, options?: ApiRequestOptions) => {
    return request(endpoint, { method: 'GET', ...options });
  }, [request]);

  const post = useCallback((endpoint: string, body?: unknown, options?: ApiRequestOptions) => {
    return request(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }, [request]);

  const put = useCallback((endpoint: string, body?: unknown, options?: ApiRequestOptions) => {
    return request(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }, [request]);

  const patch = useCallback((endpoint: string, body?: unknown, options?: ApiRequestOptions) => {
    return request(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }, [request]);

  const del = useCallback((endpoint: string, options?: ApiRequestOptions) => {
    return request(endpoint, { method: 'DELETE', ...options });
  }, [request]);

  return {
    ...state,
    request,
    get,
    post,
    put,
    patch,
    del,
  };
}

// Simple fetch wrapper for one-off requests
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { skipAuth, ...fetchOptions } = options;
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  if (token && !skipAuth) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}
