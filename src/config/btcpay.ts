// BTCPay Server Configuration
// 
// SECURITY: All credentials MUST be provided via environment variables.
// Never hardcode API keys or secrets in client-side code.
//
// Required environment variables:
//   VITE_BTCPAY_URL=https://your-btcpay-instance.com
//   VITE_BTCPAY_STORE_ID=your-store-id
//   VITE_BTCPAY_API_KEY=your-legacy-api-key (backend only - do not expose to client)
//   VITE_BTCPAY_WEBHOOK_SECRET=your-webhook-secret (backend only - do not expose to client)
//
// NOTE: For production, BTCPay API operations should be proxied through
// a secure backend/edge function. API keys should never be in client code.

export const BTCPAY_CONFIG = {
  // Your BTCPay Server URL (no trailing slash)
  url: import.meta.env.VITE_BTCPAY_URL || '',
  
  // Store ID from BTCPay Server (public, safe to expose)
  storeId: import.meta.env.VITE_BTCPAY_STORE_ID || '',
  
  // API Key - MUST be set via environment variable, never hardcode
  // WARNING: This should ideally only be used server-side
  apiKey: import.meta.env.VITE_BTCPAY_API_KEY || '',
  
  // Webhook Secret - MUST be set via environment variable, never hardcode
  // WARNING: This should only be used server-side for webhook verification
  webhookSecret: import.meta.env.VITE_BTCPAY_WEBHOOK_SECRET || '',
  
  // Invoice expiration in minutes (default 15 minutes)
  invoiceExpirationMinutes: 15,
  
  // Default currency for invoices
  defaultCurrency: 'USD',
  
  // Accepted crypto currencies
  supportedCurrencies: ['BTC', 'LTC', 'XMR', 'USDT', 'SOL'],
};

// Check if BTCPay is properly configured
export const isBTCPayConfigured = (): boolean => {
  return !!(
    BTCPAY_CONFIG.url && 
    BTCPAY_CONFIG.url !== 'https://btcpay.example.com' &&
    BTCPAY_CONFIG.storeId &&
    BTCPAY_CONFIG.apiKey
  );
};

// Generate BTCPay checkout URL for an invoice
export const getBTCPayCheckoutUrl = (invoiceId: string): string => {
  return `${BTCPAY_CONFIG.url}/i/${invoiceId}`;
};

// API endpoint for creating invoices
export const getBTCPayApiUrl = (endpoint: string): string => {
  return `${BTCPAY_CONFIG.url}/api/v1/stores/${BTCPAY_CONFIG.storeId}${endpoint}`;
};
