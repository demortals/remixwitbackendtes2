// EasyPost API Service for shipping label generation
// Configure VITE_EASYPOST_API_KEY in environment variables

import { API_CONFIG, isEasyPostConfigured } from '@/config/api';

// EasyPost Types
export interface EasyPostAddress {
  name: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface EasyPostParcel {
  length: number; // inches
  width: number;
  height: number;
  weight: number; // oz
}

export interface EasyPostRate {
  id: string;
  carrier: string;
  service: string;
  rate: string;
  currency: string;
  deliveryDays: number | null;
  deliveryDate: string | null;
  deliveryDateGuaranteed: boolean;
}

export interface EasyPostShipment {
  id: string;
  object: string;
  mode: 'test' | 'production';
  status: string;
  toAddress: EasyPostAddress;
  fromAddress: EasyPostAddress;
  parcel: EasyPostParcel;
  rates: EasyPostRate[];
  selectedRate?: EasyPostRate;
  postageLabel?: {
    id: string;
    labelUrl: string;
    labelPdfUrl: string;
    labelZplUrl?: string;
  };
  tracker?: {
    id: string;
    trackingCode: string;
    publicUrl: string;
    status: string;
  };
}

export interface EasyPostLabel {
  id: string;
  trackingCode: string;
  labelUrl: string;
  labelPdfUrl: string;
  carrier: string;
  service: string;
  rate: string;
  publicTrackingUrl: string;
}

// Mock data for demo mode
const mockRates: EasyPostRate[] = [
  { id: 'rate_1', carrier: 'USPS', service: 'Priority', rate: '8.50', currency: 'USD', deliveryDays: 2, deliveryDate: null, deliveryDateGuaranteed: false },
  { id: 'rate_2', carrier: 'USPS', service: 'First Class', rate: '4.25', currency: 'USD', deliveryDays: 5, deliveryDate: null, deliveryDateGuaranteed: false },
  { id: 'rate_3', carrier: 'UPS', service: 'Ground', rate: '12.00', currency: 'USD', deliveryDays: 5, deliveryDate: null, deliveryDateGuaranteed: false },
  { id: 'rate_4', carrier: 'UPS', service: '2nd Day Air', rate: '24.50', currency: 'USD', deliveryDays: 2, deliveryDate: null, deliveryDateGuaranteed: true },
  { id: 'rate_5', carrier: 'FedEx', service: 'Ground', rate: '11.25', currency: 'USD', deliveryDays: 4, deliveryDate: null, deliveryDateGuaranteed: false },
  { id: 'rate_6', carrier: 'FedEx', service: 'Express Saver', rate: '28.00', currency: 'USD', deliveryDays: 3, deliveryDate: null, deliveryDateGuaranteed: true },
];

// Generate mock tracking number
function generateMockTrackingNumber(carrier: string): string {
  const prefix = carrier === 'USPS' ? '9400' : carrier === 'UPS' ? '1Z' : '7489';
  const random = Math.random().toString().slice(2, 14);
  return `${prefix}${random}`;
}

// Delay for simulating API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// EasyPost API wrapper
class EasyPostService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = API_CONFIG.easypostApiKey;
    this.baseUrl = API_CONFIG.easypostBaseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Basic ${btoa(this.apiKey + ':')}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: 'Request failed' } }));
      throw new Error(error.error?.message || `EasyPost API error: ${response.status}`);
    }

    return response.json();
  }

  // Create a shipment and get rates
  async createShipment(
    toAddress: EasyPostAddress,
    fromAddress: EasyPostAddress,
    parcel: EasyPostParcel
  ): Promise<EasyPostShipment> {
    // Demo mode
    if (!isEasyPostConfigured()) {
      await delay(800);
      return {
        id: `shp_demo_${Date.now()}`,
        object: 'Shipment',
        mode: 'test',
        status: 'unknown',
        toAddress,
        fromAddress,
        parcel,
        rates: mockRates,
      };
    }

    return this.request<EasyPostShipment>('/shipments', {
      method: 'POST',
      body: JSON.stringify({
        shipment: {
          to_address: {
            name: toAddress.name,
            company: toAddress.company,
            street1: toAddress.street1,
            street2: toAddress.street2,
            city: toAddress.city,
            state: toAddress.state,
            zip: toAddress.zip,
            country: toAddress.country,
            phone: toAddress.phone,
            email: toAddress.email,
          },
          from_address: {
            name: fromAddress.name,
            company: fromAddress.company,
            street1: fromAddress.street1,
            street2: fromAddress.street2,
            city: fromAddress.city,
            state: fromAddress.state,
            zip: fromAddress.zip,
            country: fromAddress.country,
            phone: fromAddress.phone,
            email: fromAddress.email,
          },
          parcel: {
            length: parcel.length,
            width: parcel.width,
            height: parcel.height,
            weight: parcel.weight,
          },
        },
      }),
    });
  }

  // Purchase a label for a shipment
  async buyLabel(shipmentId: string, rateId: string): Promise<EasyPostLabel> {
    // Demo mode
    if (!isEasyPostConfigured()) {
      await delay(1200);
      const rate = mockRates.find(r => r.id === rateId) || mockRates[0];
      const trackingCode = generateMockTrackingNumber(rate.carrier);
      
      return {
        id: `lbl_demo_${Date.now()}`,
        trackingCode,
        labelUrl: `https://easypost-files.s3.us-west-2.amazonaws.com/files/postage_label/demo.png`,
        labelPdfUrl: `https://easypost-files.s3.us-west-2.amazonaws.com/files/postage_label/demo.pdf`,
        carrier: rate.carrier,
        service: rate.service,
        rate: rate.rate,
        publicTrackingUrl: `https://track.easypost.com/demo/${trackingCode}`,
      };
    }

    const shipment = await this.request<EasyPostShipment>(`/shipments/${shipmentId}/buy`, {
      method: 'POST',
      body: JSON.stringify({
        rate: { id: rateId },
      }),
    });

    return {
      id: shipment.postageLabel?.id || '',
      trackingCode: shipment.tracker?.trackingCode || '',
      labelUrl: shipment.postageLabel?.labelUrl || '',
      labelPdfUrl: shipment.postageLabel?.labelPdfUrl || '',
      carrier: shipment.selectedRate?.carrier || '',
      service: shipment.selectedRate?.service || '',
      rate: shipment.selectedRate?.rate || '',
      publicTrackingUrl: shipment.tracker?.publicUrl || '',
    };
  }

  // Validate an address
  async validateAddress(address: EasyPostAddress): Promise<{ valid: boolean; address: EasyPostAddress; errors?: string[] }> {
    // Demo mode
    if (!isEasyPostConfigured()) {
      await delay(400);
      return { valid: true, address };
    }

    try {
      const result = await this.request<{ verifications: { delivery: { success: boolean; errors: Array<{ message: string }> } } }>('/addresses', {
        method: 'POST',
        body: JSON.stringify({
          address: {
            name: address.name,
            street1: address.street1,
            street2: address.street2,
            city: address.city,
            state: address.state,
            zip: address.zip,
            country: address.country,
            verify: ['delivery'],
          },
        }),
      });

      return {
        valid: result.verifications?.delivery?.success || false,
        address,
        errors: result.verifications?.delivery?.errors?.map(e => e.message),
      };
    } catch (err) {
      return {
        valid: false,
        address,
        errors: [err instanceof Error ? err.message : 'Address validation failed'],
      };
    }
  }

  // Get tracking info
  async getTracking(carrier: string, trackingCode: string): Promise<{
    status: string;
    estimatedDelivery: string | null;
    events: Array<{ datetime: string; message: string; city: string; state: string }>;
  }> {
    // Demo mode
    if (!isEasyPostConfigured()) {
      await delay(500);
      return {
        status: 'in_transit',
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        events: [
          { datetime: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), message: 'In transit to destination', city: 'Phoenix', state: 'AZ' },
          { datetime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), message: 'Departed facility', city: 'Los Angeles', state: 'CA' },
          { datetime: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(), message: 'Shipment picked up', city: 'San Francisco', state: 'CA' },
        ],
      };
    }

    const tracker = await this.request<{
      status: string;
      est_delivery_date: string | null;
      tracking_details: Array<{ datetime: string; message: string; tracking_location: { city: string; state: string } }>;
    }>('/trackers', {
      method: 'POST',
      body: JSON.stringify({
        tracker: { tracking_code: trackingCode, carrier },
      }),
    });

    return {
      status: tracker.status,
      estimatedDelivery: tracker.est_delivery_date,
      events: tracker.tracking_details.map(d => ({
        datetime: d.datetime,
        message: d.message,
        city: d.tracking_location?.city || '',
        state: d.tracking_location?.state || '',
      })),
    };
  }
}

export const easyPostService = new EasyPostService();

// React hook for EasyPost
export function useEasyPost() {
  return {
    createShipment: easyPostService.createShipment.bind(easyPostService),
    buyLabel: easyPostService.buyLabel.bind(easyPostService),
    validateAddress: easyPostService.validateAddress.bind(easyPostService),
    getTracking: easyPostService.getTracking.bind(easyPostService),
    isConfigured: isEasyPostConfigured(),
  };
}
