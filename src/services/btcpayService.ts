// BTCPay Server Invoice Service
// 
// NOTE: This client-side implementation exposes the API key.
// For production, move invoice creation to a backend/edge function.

import { BTCPAY_CONFIG, isBTCPayConfigured, getBTCPayCheckoutUrl } from '@/config/btcpay';

export interface BTCPayInvoice {
  id: string;
  checkoutLink: string;
  status: 'New' | 'Processing' | 'Expired' | 'Invalid' | 'Settled' | 'Complete';
  amount: string;
  currency: string;
  createdTime: number;
  expirationTime: number;
  monitoringExpiration: number;
}

export interface CreateInvoiceParams {
  amount: number;
  currency?: string;
  orderId: string;
  buyerEmail?: string;
  itemDesc?: string;
  redirectUrl?: string;
  notificationUrl?: string;
  metadata?: Record<string, string>;
}

export interface BTCPayError {
  code: string;
  message: string;
}

class BTCPayService {
  private baseUrl: string;
  private storeId: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = BTCPAY_CONFIG.url;
    this.storeId = BTCPAY_CONFIG.storeId;
    this.apiKey = BTCPAY_CONFIG.apiKey;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}/api/v1/stores/${this.storeId}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `token ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `BTCPay API error: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Check if BTCPay is properly configured
   */
  isConfigured(): boolean {
    return isBTCPayConfigured();
  }

  /**
   * Create a new payment invoice
   */
  async createInvoice(params: CreateInvoiceParams): Promise<BTCPayInvoice> {
    if (!this.isConfigured()) {
      throw new Error('BTCPay Server is not configured. Please update src/config/btcpay.ts');
    }

    const invoiceData = {
      amount: params.amount.toString(),
      currency: params.currency || BTCPAY_CONFIG.defaultCurrency,
      metadata: {
        orderId: params.orderId,
        itemDesc: params.itemDesc || `Order #${params.orderId}`,
        ...params.metadata,
      },
      checkout: {
        speedPolicy: 'MediumSpeed',
        expirationMinutes: BTCPAY_CONFIG.invoiceExpirationMinutes,
        monitoringMinutes: 60,
        paymentTolerance: 0,
        redirectURL: params.redirectUrl,
        redirectAutomatically: true,
        requiresRefundEmail: false,
      },
      receipt: {
        enabled: true,
        showQR: true,
      },
    };

    if (params.buyerEmail) {
      Object.assign(invoiceData, {
        buyer: {
          email: params.buyerEmail,
        },
      });
    }

    const invoice = await this.request<any>('/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    });

    return {
      id: invoice.id,
      checkoutLink: getBTCPayCheckoutUrl(invoice.id),
      status: invoice.status,
      amount: invoice.amount,
      currency: invoice.currency,
      createdTime: new Date(invoice.createdTime).getTime(),
      expirationTime: new Date(invoice.expirationTime).getTime(),
      monitoringExpiration: new Date(invoice.monitoringExpiration).getTime(),
    };
  }

  /**
   * Get invoice details by ID
   */
  async getInvoice(invoiceId: string): Promise<BTCPayInvoice> {
    if (!this.isConfigured()) {
      throw new Error('BTCPay Server is not configured');
    }

    const invoice = await this.request<any>(`/invoices/${invoiceId}`);

    return {
      id: invoice.id,
      checkoutLink: getBTCPayCheckoutUrl(invoice.id),
      status: invoice.status,
      amount: invoice.amount,
      currency: invoice.currency,
      createdTime: new Date(invoice.createdTime).getTime(),
      expirationTime: new Date(invoice.expirationTime).getTime(),
      monitoringExpiration: new Date(invoice.monitoringExpiration).getTime(),
    };
  }

  /**
   * Get the checkout URL for an invoice
   */
  getCheckoutUrl(invoiceId: string): string {
    return getBTCPayCheckoutUrl(invoiceId);
  }

  /**
   * Open BTCPay checkout in a new window
   */
  openCheckout(invoiceId: string): Window | null {
    const url = this.getCheckoutUrl(invoiceId);
    return window.open(url, '_blank', 'width=500,height=700');
  }
}

// Export singleton instance
export const btcpayService = new BTCPayService();

// React hook for BTCPay
export function useBTCPay() {
  return {
    isConfigured: btcpayService.isConfigured(),
    createInvoice: btcpayService.createInvoice.bind(btcpayService),
    getInvoice: btcpayService.getInvoice.bind(btcpayService),
    getCheckoutUrl: btcpayService.getCheckoutUrl.bind(btcpayService),
    openCheckout: btcpayService.openCheckout.bind(btcpayService),
  };
}
