// Mock EasyPost-style shipping service for demo purposes

export interface Address {
  name: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Parcel {
  weight: number; // in ounces
  length: number; // in inches
  width: number;
  height: number;
}

export interface ShippingRate {
  id: string;
  carrier: string;
  service: string;
  rate: number;
  currency: string;
  deliveryDays: number;
  deliveryDate: string;
}

export interface ShippingLabel {
  id: string;
  trackingNumber: string;
  carrier: string;
  service: string;
  labelUrl: string;
  createdAt: string;
  rate: number;
}

export interface Shipment {
  id: string;
  fromAddress: Address;
  toAddress: Address;
  parcel: Parcel;
  rates: ShippingRate[];
  selectedRate?: ShippingRate;
  label?: ShippingLabel;
  status: 'pending' | 'purchased' | 'shipped' | 'delivered';
}

// Simulated carrier rates
const CARRIER_CONFIGS = [
  { carrier: 'USPS', service: 'Priority Mail', baseRate: 7.99, daysMin: 2, daysMax: 3 },
  { carrier: 'USPS', service: 'Priority Mail Express', baseRate: 26.95, daysMin: 1, daysMax: 2 },
  { carrier: 'USPS', service: 'Ground Advantage', baseRate: 5.49, daysMin: 3, daysMax: 5 },
  { carrier: 'UPS', service: 'Ground', baseRate: 9.99, daysMin: 3, daysMax: 5 },
  { carrier: 'UPS', service: '2nd Day Air', baseRate: 19.99, daysMin: 2, daysMax: 2 },
  { carrier: 'UPS', service: 'Next Day Air', baseRate: 34.99, daysMin: 1, daysMax: 1 },
  { carrier: 'FedEx', service: 'Ground', baseRate: 10.49, daysMin: 3, daysMax: 5 },
  { carrier: 'FedEx', service: 'Express Saver', baseRate: 22.99, daysMin: 2, daysMax: 3 },
  { carrier: 'FedEx', service: 'Overnight', baseRate: 39.99, daysMin: 1, daysMax: 1 },
];

// Calculate dimensional weight
const calculateDimWeight = (parcel: Parcel): number => {
  const dimFactor = 139; // Standard DIM factor
  return (parcel.length * parcel.width * parcel.height) / dimFactor;
};

// Calculate billable weight (greater of actual vs dimensional)
const getBillableWeight = (parcel: Parcel): number => {
  const dimWeight = calculateDimWeight(parcel);
  const actualWeight = parcel.weight / 16; // Convert oz to lbs
  return Math.max(dimWeight, actualWeight);
};

// Generate random ID
const generateId = (prefix: string): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Generate mock tracking number
const generateTrackingNumber = (carrier: string): string => {
  const prefix = carrier === 'USPS' ? '94' : carrier === 'UPS' ? '1Z' : '79';
  const randomDigits = Array.from({ length: 18 }, () => Math.floor(Math.random() * 10)).join('');
  return `${prefix}${randomDigits}`;
};

// Simulate API delay
const simulateDelay = (ms: number = 800): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Get shipping rates for a shipment
export const getShippingRates = async (
  fromAddress: Address,
  toAddress: Address,
  parcel: Parcel
): Promise<ShippingRate[]> => {
  await simulateDelay();
  
  const billableWeight = getBillableWeight(parcel);
  const today = new Date();
  
  // Calculate zone-based modifier (simplified)
  const fromZip = parseInt(fromAddress.zip.substring(0, 3)) || 100;
  const toZip = parseInt(toAddress.zip.substring(0, 3)) || 100;
  const zoneDiff = Math.abs(fromZip - toZip);
  const zoneModifier = 1 + (zoneDiff / 1000) * 0.5;
  
  const rates: ShippingRate[] = CARRIER_CONFIGS.map(config => {
    // Calculate rate based on weight and zone
    const weightMultiplier = Math.max(1, billableWeight * 0.5);
    const calculatedRate = config.baseRate * weightMultiplier * zoneModifier;
    const finalRate = Math.round(calculatedRate * 100) / 100;
    
    // Calculate delivery date
    const deliveryDays = Math.floor(Math.random() * (config.daysMax - config.daysMin + 1)) + config.daysMin;
    const deliveryDate = new Date(today);
    deliveryDate.setDate(deliveryDate.getDate() + deliveryDays);
    
    return {
      id: generateId('rate'),
      carrier: config.carrier,
      service: config.service,
      rate: finalRate,
      currency: 'USD',
      deliveryDays,
      deliveryDate: deliveryDate.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      }),
    };
  });
  
  // Sort by rate
  return rates.sort((a, b) => a.rate - b.rate);
};

// Purchase a shipping label
export const purchaseLabel = async (
  shipment: Shipment,
  rateId: string
): Promise<ShippingLabel> => {
  await simulateDelay(1200);
  
  const selectedRate = shipment.rates.find(r => r.id === rateId);
  if (!selectedRate) {
    throw new Error('Invalid rate selected');
  }
  
  const label: ShippingLabel = {
    id: generateId('lbl'),
    trackingNumber: generateTrackingNumber(selectedRate.carrier),
    carrier: selectedRate.carrier,
    service: selectedRate.service,
    labelUrl: `https://demo.easypost.com/labels/${generateId('label')}.png`,
    createdAt: new Date().toISOString(),
    rate: selectedRate.rate,
  };
  
  return label;
};

// Create a shipment
export const createShipment = async (
  fromAddress: Address,
  toAddress: Address,
  parcel: Parcel
): Promise<Shipment> => {
  const rates = await getShippingRates(fromAddress, toAddress, parcel);
  
  return {
    id: generateId('shp'),
    fromAddress,
    toAddress,
    parcel,
    rates,
    status: 'pending',
  };
};

// Track a shipment (mock)
export const trackShipment = async (trackingNumber: string): Promise<{
  status: string;
  location: string;
  timestamp: string;
  events: Array<{ status: string; location: string; timestamp: string }>;
}> => {
  await simulateDelay(600);
  
  const events = [
    { status: 'Delivered', location: 'Front Door', timestamp: new Date().toISOString() },
    { status: 'Out for Delivery', location: 'Local Post Office', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { status: 'In Transit', location: 'Regional Facility', timestamp: new Date(Date.now() - 86400000).toISOString() },
    { status: 'Accepted', location: 'Origin Facility', timestamp: new Date(Date.now() - 172800000).toISOString() },
  ];
  
  return {
    status: events[0].status,
    location: events[0].location,
    timestamp: events[0].timestamp,
    events,
  };
};

// Validate address (mock)
export const validateAddress = async (address: Address): Promise<{
  valid: boolean;
  suggestions?: Address[];
}> => {
  await simulateDelay(400);
  
  // Simple validation
  const isValid = address.street1.length > 0 && 
                  address.city.length > 0 && 
                  address.state.length === 2 && 
                  /^\d{5}(-\d{4})?$/.test(address.zip);
  
  return { valid: isValid };
};
