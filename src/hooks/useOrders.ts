// Orders API hook with demo data fallback
import { useState, useEffect, useCallback } from 'react';
import { isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';
import type { Order } from '@/types/auth';

// Demo orders for when backend is unavailable
const demoOrders: Order[] = [
  {
    id: 'demo-1',
    orderNumber: 'ORD-2024-001',
    status: 'delivered',
    items: [
      { id: '1', productId: '1', name: 'Minimalist Leather Watch', quantity: 1, price: 149, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80' },
    ],
    total: 149,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    shippingAddress: { street: '123 Demo St', city: 'San Francisco', state: 'CA', zip: '94102', country: 'USA' },
    trackingNumber: '1Z999AA10123456784',
    trackingCarrier: 'UPS',
  },
  {
    id: 'demo-2',
    orderNumber: 'ORD-2024-002',
    status: 'processing',
    items: [
      { id: '2', productId: '2', name: 'Wireless Headphones', quantity: 1, price: 249, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&q=80' },
      { id: '3', productId: '3', name: 'Organic Cotton T-Shirt', quantity: 2, price: 98, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&q=80' },
    ],
    total: 347,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    shippingAddress: { street: '456 Test Ave', city: 'Los Angeles', state: 'CA', zip: '90001', country: 'USA' },
  },
];

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!isBackendAvailable()) {
      setOrders(demoOrders);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<Order[]>('/orders');
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
      setOrders(demoOrders);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return { orders, loading, error, refetch: fetchOrders };
}

export function useOrder(id: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrder() {
      if (!isBackendAvailable()) {
        const demo = demoOrders.find(o => o.id === id);
        setOrder(demo || null);
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest<Order>(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch order');
        setOrder(demoOrders.find(o => o.id === id) || null);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [id]);

  return { order, loading, error };
}

// Admin order management
export function useOrderAdmin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllOrders = useCallback(async (): Promise<Order[]> => {
    if (!isBackendAvailable()) {
      return demoOrders;
    }
    
    try {
      return await apiRequest<Order[]>('/admin/orders');
    } catch {
      return demoOrders;
    }
  }, []);

  const updateOrderStatus = useCallback(async (
    orderId: string, 
    status: Order['status'],
    trackingInfo?: { trackingNumber?: string; trackingCarrier?: string; trackingUrl?: string }
  ) => {
    setLoading(true);
    setError(null);
    
    try {
      if (isBackendAvailable()) {
        return await apiRequest<Order>(`/admin/orders/${orderId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status, ...trackingInfo }),
        });
      }
      // Demo mode: return mock updated order
      return { ...demoOrders[0], id: orderId, status, ...trackingInfo };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsShipped = useCallback(async (
    orderId: string,
    trackingNumber: string,
    trackingCarrier: string,
    trackingUrl?: string
  ) => {
    return updateOrderStatus(orderId, 'shipped', { trackingNumber, trackingCarrier, trackingUrl });
  }, [updateOrderStatus]);

  const cancelOrder = useCallback(async (orderId: string) => {
    return updateOrderStatus(orderId, 'cancelled');
  }, [updateOrderStatus]);

  return { getAllOrders, updateOrderStatus, markAsShipped, cancelOrder, loading, error };
}
