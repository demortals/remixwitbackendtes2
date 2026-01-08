import { useState, useCallback } from 'react';
import { getShippingRates, ShippingRate, Address, Parcel } from '@/services/shippingService';

interface UseShippingRatesResult {
  rates: ShippingRate[];
  loading: boolean;
  error: string | null;
  fetchRates: (toAddress: Partial<Address>, cartWeight?: number) => Promise<ShippingRate[]>;
  clearRates: () => void;
}

// Default store address (would be configured in settings)
const DEFAULT_FROM_ADDRESS: Address = {
  name: 'Greenfield Gardens',
  street1: '123 Hemp Way',
  city: 'Denver',
  state: 'CO',
  zip: '80202',
  country: 'US',
};

// Default parcel dimensions for typical orders
const getDefaultParcel = (itemCount: number, estimatedWeight: number): Parcel => {
  // Scale dimensions based on order size
  const baseWeight = Math.max(8, estimatedWeight); // minimum 8 oz
  return {
    weight: baseWeight + (itemCount * 2), // Add 2oz per item for packaging
    length: Math.min(12 + itemCount * 2, 24),
    width: Math.min(8 + itemCount, 16),
    height: Math.min(4 + Math.floor(itemCount / 2), 12),
  };
};

export function useShippingRates(): UseShippingRatesResult {
  const [rates, setRates] = useState<ShippingRate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = useCallback(async (
    toAddress: Partial<Address>,
    cartWeight: number = 16
  ): Promise<ShippingRate[]> => {
    // Validate minimum address info
    if (!toAddress.city || !toAddress.zip || !toAddress.country) {
      setError('Please provide city, zip code, and country');
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      // Build full address with defaults
      const fullToAddress: Address = {
        name: toAddress.name || 'Customer',
        street1: toAddress.street1 || '123 Main St',
        street2: toAddress.street2,
        city: toAddress.city,
        state: toAddress.state || inferStateFromZip(toAddress.zip),
        zip: toAddress.zip,
        country: toAddress.country,
      };

      // Create parcel based on estimated cart
      const parcel = getDefaultParcel(1, cartWeight);

      const fetchedRates = await getShippingRates(DEFAULT_FROM_ADDRESS, fullToAddress, parcel);
      setRates(fetchedRates);
      return fetchedRates;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch rates';
      setError(message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const clearRates = useCallback(() => {
    setRates([]);
    setError(null);
  }, []);

  return { rates, loading, error, fetchRates, clearRates };
}

// Simple state inference from zip code (US only)
function inferStateFromZip(zip: string): string {
  const zipNum = parseInt(zip.substring(0, 3));
  
  // Very simplified mapping
  if (zipNum >= 100 && zipNum <= 149) return 'NY';
  if (zipNum >= 150 && zipNum <= 196) return 'PA';
  if (zipNum >= 197 && zipNum <= 199) return 'DE';
  if (zipNum >= 200 && zipNum <= 205) return 'DC';
  if (zipNum >= 206 && zipNum <= 219) return 'MD';
  if (zipNum >= 220 && zipNum <= 246) return 'VA';
  if (zipNum >= 247 && zipNum <= 268) return 'WV';
  if (zipNum >= 270 && zipNum <= 289) return 'NC';
  if (zipNum >= 290 && zipNum <= 299) return 'SC';
  if (zipNum >= 300 && zipNum <= 319) return 'GA';
  if (zipNum >= 320 && zipNum <= 349) return 'FL';
  if (zipNum >= 350 && zipNum <= 369) return 'AL';
  if (zipNum >= 370 && zipNum <= 385) return 'TN';
  if (zipNum >= 386 && zipNum <= 397) return 'MS';
  if (zipNum >= 400 && zipNum <= 427) return 'KY';
  if (zipNum >= 430 && zipNum <= 459) return 'OH';
  if (zipNum >= 460 && zipNum <= 479) return 'IN';
  if (zipNum >= 480 && zipNum <= 499) return 'MI';
  if (zipNum >= 500 && zipNum <= 528) return 'IA';
  if (zipNum >= 530 && zipNum <= 549) return 'WI';
  if (zipNum >= 550 && zipNum <= 567) return 'MN';
  if (zipNum >= 570 && zipNum <= 577) return 'SD';
  if (zipNum >= 580 && zipNum <= 588) return 'ND';
  if (zipNum >= 590 && zipNum <= 599) return 'MT';
  if (zipNum >= 600 && zipNum <= 629) return 'IL';
  if (zipNum >= 630 && zipNum <= 658) return 'MO';
  if (zipNum >= 660 && zipNum <= 679) return 'KS';
  if (zipNum >= 680 && zipNum <= 693) return 'NE';
  if (zipNum >= 700 && zipNum <= 714) return 'LA';
  if (zipNum >= 716 && zipNum <= 729) return 'AR';
  if (zipNum >= 730 && zipNum <= 749) return 'OK';
  if (zipNum >= 750 && zipNum <= 799) return 'TX';
  if (zipNum >= 800 && zipNum <= 816) return 'CO';
  if (zipNum >= 820 && zipNum <= 831) return 'WY';
  if (zipNum >= 832 && zipNum <= 838) return 'ID';
  if (zipNum >= 840 && zipNum <= 847) return 'UT';
  if (zipNum >= 850 && zipNum <= 865) return 'AZ';
  if (zipNum >= 870 && zipNum <= 884) return 'NM';
  if (zipNum >= 889 && zipNum <= 898) return 'NV';
  if (zipNum >= 900 && zipNum <= 961) return 'CA';
  if (zipNum >= 967 && zipNum <= 968) return 'HI';
  if (zipNum >= 970 && zipNum <= 979) return 'OR';
  if (zipNum >= 980 && zipNum <= 994) return 'WA';
  if (zipNum >= 995 && zipNum <= 999) return 'AK';
  
  return 'NY'; // Default fallback
}
