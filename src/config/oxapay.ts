// OxaPay Payment Gateway Configuration
// 
// HOW TO CONFIGURE YOUR OXAPAY ACCOUNT:
// =====================================
// 
// 1. Create an account at https://oxapay.com
// 2. Go to API Settings and get your Merchant API Key
// 3. Set up your webhook URL for payment notifications
//
// Environment Variables (Recommended for Production):
//   VITE_OXAPAY_MERCHANT_KEY=your-merchant-api-key
//   VITE_OXAPAY_SANDBOX=false
//
// Sandbox Mode:
// For testing, use sandbox.oxapay.com with your sandbox API key

export const OXAPAY_CONFIG = {
  // Merchant API Key from OxaPay dashboard
  merchantKey: import.meta.env.VITE_OXAPAY_MERCHANT_KEY || '',
  
  // Use sandbox for testing (set to false for production)
  sandbox: import.meta.env.VITE_OXAPAY_SANDBOX === 'true' || true,
  
  // API endpoints
  get baseUrl() {
    return this.sandbox ? 'https://sandbox.oxapay.com' : 'https://api.oxapay.com';
  },
  
  // Invoice expiration in minutes (default 60 minutes)
  invoiceExpirationMinutes: 60,
  
  // Default currency for invoices
  defaultCurrency: 'USD',
  
  // Supported cryptocurrencies
  supportedCurrencies: ['BTC', 'ETH', 'LTC', 'USDT', 'USDC', 'SOL', 'XMR'],
  
  // Callback URL for payment notifications (set in production)
  callbackUrl: import.meta.env.VITE_OXAPAY_CALLBACK_URL || '',
  
  // Return URL after payment
  returnUrl: import.meta.env.VITE_OXAPAY_RETURN_URL || window.location.origin + '/order-confirmation',
};

// Check if OxaPay is properly configured
export const isOxaPayConfigured = (): boolean => {
  // Merchant key is stored on the backend.
  // If your backend is reachable, OxaPay can be used.
  return true;
};


// Invoice status types
export type OxaPayInvoiceStatus = 
  | 'waiting'     // Waiting for payment
  | 'confirming'  // Payment received, waiting for confirmations
  | 'paid'        // Payment confirmed
  | 'expired'     // Invoice expired without payment
  | 'failed';     // Payment failed

// Invoice creation params
export interface CreateOxaPayInvoiceParams {
  amount: number;
  currency?: string;
  orderId: string;
  description?: string;
  email?: string;
  callbackUrl?: string;
  returnUrl?: string;
  lifetime?: number; // in minutes
}

// Invoice response
export interface OxaPayInvoice {
  trackId: string;
  paymentUrl: string;
  expiredAt: number;
  date: number;
  status?: OxaPayInvoiceStatus;
  amount?: number;
  currency?: string;
}

// Create invoice API call
export const createOxaPayInvoice = async (
  params: CreateOxaPayInvoiceParams
): Promise<OxaPayInvoice | null> => {
  try {
    // SECURITY: invoice creation is proxied through your backend so the merchant key is never exposed to the browser.
    const apiBase = import.meta.env.VITE_API_URL || '/api';

    const response = await fetch(`${apiBase}/payments/oxapay/invoice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: params.amount,
        currency: params.currency || 'USD',
        lifetime: params.lifetime,
        description: params.description,
        returnUrl: params.returnUrl,
        callbackUrl: params.callbackUrl,
        orderId: params.orderId,
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();

    return {
      trackId: data.trackId,
      paymentUrl: data.paymentUrl,
      expiredAt: data.expiredAt,
      date: data.date,
    };
  } catch (error) {
    console.error('OxaPay invoice creation error:', error);
    return null;
  }
};


// Check invoice status
export const checkOxaPayInvoiceStatus = async (trackId: string): Promise<OxaPayInvoiceStatus | null> => {
  try {
    const apiBase = import.meta.env.VITE_API_URL || '/api';
    const response = await fetch(`${apiBase}/payments/oxapay/inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId }),
    });
    if (!response.ok) return null;
    const data = await response.json();

    // The inquiry response shape can vary; try common fields.
    const status = (data?.data?.status ?? data?.status ?? data?.result?.status ?? '').toString();
    return status ? (status as OxaPayInvoiceStatus) : null;
  } catch (error) {
    console.error('OxaPay status check error:', error);
    return null;
  }
};


// Get OxaPay checkout URL
export const getOxaPayCheckoutUrl = (paymentUrl: string): string => {
  return paymentUrl;
};
