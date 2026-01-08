// API Configuration for self-hosted backend (PocketBase)
// Configure via environment variables

export const API_CONFIG = {
  // Base URL for PocketBase or custom backend
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  
  // EasyPost API configuration
  easypostApiKey: import.meta.env.VITE_EASYPOST_API_KEY || '',
  easypostBaseUrl: 'https://api.easypost.com/v2',
  
  // Feature flags
  useMockData: !import.meta.env.VITE_API_URL,
};

// Check if backend is available
export const isBackendAvailable = (): boolean => {
  return !!import.meta.env.VITE_API_URL;
};

// Check if EasyPost is configured
export const isEasyPostConfigured = (): boolean => {
  return !!import.meta.env.VITE_EASYPOST_API_KEY;
};
