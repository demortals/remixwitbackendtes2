// Refunds API hook with demo data fallback
import { useState, useCallback } from 'react';
import { isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';

export interface Refund {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  walletAddress?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  reason: string;
  notes?: string;
  createdAt: string;
  processedAt?: string;
}

export interface RefundRequest {
  orderId: string;
  amount: number;
  walletAddress?: string;
  reason: string;
}

// Demo refunds
const demoRefunds: Refund[] = [
  {
    id: 'ref-1',
    orderId: 'demo-1',
    orderNumber: 'ORD-2024-001',
    amount: 149,
    currency: 'USD',
    walletAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    status: 'completed',
    reason: 'Product damaged during shipping',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    processedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function useRefunds() {
  const [refunds, setRefunds] = useState<Refund[]>(demoRefunds);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRefunds = useCallback(async () => {
    if (!isBackendAvailable()) {
      setRefunds(demoRefunds);
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<Refund[]>('/admin/refunds');
      setRefunds(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch refunds');
      setRefunds(demoRefunds);
    } finally {
      setLoading(false);
    }
  }, []);

  const createRefund = useCallback(async (request: RefundRequest): Promise<Refund> => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const refund = await apiRequest<Refund>('/admin/refunds', {
          method: 'POST',
          body: JSON.stringify(request),
        });
        setRefunds(prev => [...prev, refund]);
        return refund;
      }
      
      // Demo mode
      const newRefund: Refund = {
        id: `ref-${Date.now()}`,
        orderId: request.orderId,
        orderNumber: `ORD-${Date.now()}`,
        amount: request.amount,
        currency: 'USD',
        walletAddress: request.walletAddress,
        status: 'pending',
        reason: request.reason,
        createdAt: new Date().toISOString(),
      };
      setRefunds(prev => [...prev, newRefund]);
      return newRefund;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create refund');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const processRefund = useCallback(async (refundId: string, notes?: string): Promise<Refund> => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const refund = await apiRequest<Refund>(`/admin/refunds/${refundId}/process`, {
          method: 'POST',
          body: JSON.stringify({ notes }),
        });
        setRefunds(prev => prev.map(r => r.id === refundId ? refund : r));
        return refund;
      }
      
      // Demo mode
      const updated: Refund = {
        ...refunds.find(r => r.id === refundId)!,
        status: 'completed',
        notes,
        processedAt: new Date().toISOString(),
      };
      setRefunds(prev => prev.map(r => r.id === refundId ? updated : r));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process refund');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refunds]);

  return { refunds, fetchRefunds, createRefund, processRefund, loading, error };
}
